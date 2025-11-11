// pages/input/recomenai.js
document.addEventListener("DOMContentLoaded", () => {
  // ===== Seeder rekomendasi AI + makro =====
  const ITEMS = [
    { id:"teriyaki", title:"Ayam Teriyaki Bowl", sub:"Menu ini sangat cocok untuk kebutuhanmu",
      meal:"Lunch", desc:"Ayam teriyaki dengan nasi dan tumis sayur. Seimbang protein & karbo.",
      img:"https://images.unsplash.com/photo-1553621042-f6e147245754?q=80&w=1200&auto=format&fit=crop",
      macro:{ p:28, c:62, f:10 } },
    { id:"salad", title:"Salad Buah Yogurt", sub:"Menu ini sangat cocok untuk kebutuhanmu",
      meal:"Breakfast", desc:"Buah segar + yogurt rendah lemak. Rendah kalori, tinggi serat.",
      img:"https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1200&auto=format&fit=crop",
      macro:{ p:11, c:36, f:6 } },
    { id:"sate", title:"Sate Ayam + Lontong", sub:"Menu ini sangat cocok untuk kebutuhanmu",
      meal:"Dinner", desc:"10 tusuk sate ayam, bumbu kacang, 1 potong lontong.",
      img:"https://images.unsplash.com/photo-1589308078059-be1415eab4c3?q=80&w=1200&auto=format&fit=crop",
      macro:{ p:27, c:42, f:19 } },
    { id:"mie", title:"Mie Goreng Telur", sub:"Menu ini sangat cocok untuk kebutuhanmu",
      meal:"Lunch", desc:"Mi goreng rumahan dengan telur orak-arik. Porsi sedang.",
      img:"https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=1200&auto=format&fit=crop",
      macro:{ p:16, c:58, f:18 } },
    { id:"gudeg", title:"Gudeg + Telur", sub:"Menu ini sangat cocok untuk kebutuhanmu",
      meal:"Lunch", desc:"Gudeg manis, telur, krecek. Karbo & lemak moderat.",
      img:"https://images.unsplash.com/photo-1617195737493-7f9fdb2f2a5d?q=80&w=1200&auto=format&fit=crop",
      macro:{ p:15, c:52, f:14 } },
  ];

  // ===== Helpers =====
  const $ = (s) => document.querySelector(s);
  const kcal = (p,c,f) => Math.round(4*p + 4*c + 9*f);
  const pick = (arr) => arr[Math.floor(Math.random()*arr.length)];
  const toSlug = (m) => (m || "").toLowerCase(); // "Lunch" -> "lunch"

  // ===== Refs =====
  const img = $("#scanPreview");
  const title = $("#foodTitle");
  const sub = $("#foodSubtitle");
  const mealText = $("#mealText");
  const desc = $("#foodDesc");

  const valCal = $("#valCal");
  const valProt = $("#valProt");
  const valCarb = $("#valCarb");
  const valFat  = $("#valFat");

  const btnTry   = $("#btnTry");
  const btnDone  = $("#btnDone");
  const btnOrder = $("#btnOrder");

  // ===== State & init =====
  // baca ?meal= dari URL (mis. recomenai.html?meal=dinner)
  const urlMeal = new URL(location.href).searchParams.get("meal");
  let current  = pick(ITEMS);
  if (urlMeal) current.meal = urlMeal[0].toUpperCase() + urlMeal.slice(1); // kapitalisasi badge

  render(current);

  function render(item){
    img.src = item.img;
    title.textContent = item.title;
    sub.textContent   = "Menu ini sangat cocok untuk kebutuhanmu";
    mealText.textContent  = item.meal;
    desc.textContent  = item.desc;
    valCal.textContent  = `${kcal(item.macro.p,item.macro.c,item.macro.f)} kcal`;
    valProt.textContent = `${item.macro.p} g`;
    valCarb.textContent = `${item.macro.c} g`;
    valFat.textContent  = `${item.macro.f} g`;
  }

  // Try Another → ganti rekomendasi
  btnTry.addEventListener("click", (e)=>{
    e.preventDefault();
    const others = ITEMS.filter(it => it.id !== current.id);
    current = pick(others.length ? others : ITEMS);
    // pertahankan meal yg sedang ditarget (badge)
    current.meal = mealText.textContent || current.meal;
    render(current);
  });

  // Done → langsung simpan & ke dashboard (TANPA modal)
  btnDone.addEventListener("click", (e) => {
    e.preventDefault();
    const entry = {
      at: new Date().toISOString(),
      meal: toSlug(mealText.textContent || "lunch"), // pakai badge/param
      title: current.title,
      macro: { ...current.macro },
      kcal: kcal(current.macro.p,current.macro.c,current.macro.f),
      meta: { source: "ai-recommendation" }
    };
    try{
      const key = "captfood:entries";
      const prev = JSON.parse(localStorage.getItem(key) || "[]");
      prev.push(entry);
      localStorage.setItem(key, JSON.stringify(prev));
    }catch(err){ console.warn("localStorage error", err); }

    // redirect ke dashboard
    window.location.assign(new URL("../tracking/dashboard.html", location.href));
  });

  // Order Now → ke shop.html (bawa lat/lng kalau ada)
  btnOrder.addEventListener("click", ()=>{
    const goShop = (lat=null,lng=null)=>{
      const q = (lat!=null && lng!=null) ? `?lat=${lat}&lng=${lng}` : "";
      window.location.assign(new URL(`./shop.html${q}`, location.href));
    };
    if (!navigator.geolocation) { goShop(); return; }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        goShop(latitude.toFixed(6), longitude.toFixed(6));
      },
      _err => { goShop(); },
      { enableHighAccuracy:true, timeout:6000 }
    );
  });
});
