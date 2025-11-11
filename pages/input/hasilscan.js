// Ambil foto dari sessionStorage
const preview = document.getElementById("scanPreview");
preview.src = sessionStorage.getItem("captfood:lastScan") || "https://picsum.photos/960/600?blur=2";

// Elemen UI
const el = {
  title: document.getElementById("foodTitle"),
  sub:   document.getElementById("foodSubtitle"),
  desc:  document.getElementById("foodDesc"),
  cal:   document.getElementById("valCal"),
  p:     document.getElementById("valProt"),
  c:     document.getElementById("valCarb"),
  f:     document.getElementById("valFat"),
  refresh: document.getElementById("btnRefresh"),
  done:    document.getElementById("btnDone"),
  modal:   document.getElementById("modalAdd"),
  close:   document.getElementById("btnClose"),

  // modal suggest (baru)
  modalSuggest:   document.getElementById("modalSuggest"),
  suggestText:    document.getElementById("suggestText"),
  suggestClose:   document.getElementById("btnSuggestClose"),
  suggestLater:   document.getElementById("btnSuggestLater"),
  suggestGo:      document.getElementById("btnSuggestGo"),
};

// Seeder kandidat “hasil AI”
const seeds = [
  { title:"Nasi Ayam Teriyaki", sub:"Hasil identifikasi AI",
    desc:"Nasi putih, ayam teriyaki, tumis sayur. Porsi 1 mangkuk kecil.",
    macro:{p:24,c:65,f:12} },
  { title:"Mie Goreng Telur", sub:"Hasil identifikasi AI",
    desc:"Mi goreng rumahan dengan telur orak-arik. Porsi sedang.",
    macro:{p:16,c:58,f:18} },
  { title:"Sate Ayam + Lontong", sub:"Hasil identifikasi AI",
    desc:"10 tusuk sate ayam, bumbu kacang, 1 potong lontong.",
    macro:{p:28,c:44,f:20} },
  { title:"Salad Buah Yogurt", sub:"Hasil identifikasi AI",
    desc:"Buah segar + yogurt rendah lemak. Tekstur ringan & segar.",
    macro:{p:10,c:40,f:6} },
];
let current = seeds[Math.floor(Math.random()*seeds.length)];
const kcal = (p,c,f)=> Math.round(4*p + 4*c + 9*f);

function render(){
  el.title.textContent = current.title;
  el.sub.textContent   = current.sub;
  el.desc.textContent  = current.desc;
  el.cal.textContent   = `${kcal(current.macro.p,current.macro.c,current.macro.f)} kcal`;
  el.p.textContent     = `${current.macro.p} g`;
  el.c.textContent     = `${current.macro.c} g`;
  el.f.textContent     = `${current.macro.f} g`;
}
render();

// Refresh → recalc ringan (±12%)
el.refresh.addEventListener("click", ()=>{
  const j = (v)=> Math.max(0, Math.round(v + (Math.random()*0.24 - 0.12)*v));
  current.macro = { p:j(current.macro.p), c:j(current.macro.c), f:j(current.macro.f) };
  render();
});

// Done → buka modal Add to?
el.done.addEventListener("click", ()=> el.modal.classList.add("show"));
el.close.addEventListener("click", ()=> el.modal.classList.remove("show"));
el.modal.addEventListener("click", (e)=>{ if(e.target===el.modal) el.modal.classList.remove("show"); });

// util next meal
const MEAL_ORDER = ["breakfast","lunch","dinner","snack"];
const MEAL_LABEL = { breakfast:"Breakfast", lunch:"Lunch", dinner:"Dinner", snack:"Snack/Etc" };
function nextMeal(meal){
  const idx = MEAL_ORDER.indexOf(meal);
  if (idx < 0) return "lunch";           // default
  return MEAL_ORDER[Math.min(idx+1, MEAL_ORDER.length-1)]; // dinner->snack, snack stays snack
}

// Pilih meal → simpan; lalu tawarkan rekomendasi AI untuk meal berikutnya
el.modal.querySelectorAll(".opt").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    const chosen = btn.dataset.meal;                     // meal yang dipilih
    const next   = nextMeal(chosen);                     // meal target rekomendasi

    // simpan entry sekarang
    const entry = {
      at: new Date().toISOString(),
      meal: chosen,
      title: current.title,
      macro: {...current.macro},
      kcal: kcal(current.macro.p,current.macro.c,current.macro.f)
    };
    try{
      const key = "captfood:entries";
      const prev = JSON.parse(localStorage.getItem(key) || "[]");
      prev.push(entry);
      localStorage.setItem(key, JSON.stringify(prev));
    }catch(e){ console.warn("localStorage error", e); }

    // tutup modal add, lalu buka modal suggest
    el.modal.classList.remove("show");
    el.suggestText.textContent = `Ingin mencoba rekomendasi AI untuk ${MEAL_LABEL[next]}?`;
    el.modalSuggest.classList.add("show");

    // tombol suggest
    el.suggestLater.onclick = () => {
      el.modalSuggest.classList.remove("show");
      window.location.href = "../tracking/dashboard.html";
    };
    el.suggestClose.onclick = () => {
      el.modalSuggest.classList.remove("show");
      window.location.href = "../tracking/dashboard.html";
    };
    el.suggestGo.onclick = () => {
      el.modalSuggest.classList.remove("show");
      // arahkan ke halaman rekomendasi AI; kirim meal target via query
      window.location.href = `./recomenai.html?meal=${encodeURIComponent(next)}`;
    };
  });
});
