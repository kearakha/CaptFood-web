document.addEventListener("DOMContentLoaded", () => {
  const $ = s => document.querySelector(s);

  // === Ambil foto & judul rekomendasi dari recomenai ===
  const baseImg = sessionStorage.getItem("captfood:hero")
    || "https://images.unsplash.com/photo-1553621042-f6e147245754?q=80&w=1200&auto=format&fit=crop";
  const baseTitle = (sessionStorage.getItem("captfood:title") || "Ayam Bakar").trim();

  // Set hero image + judul (kalau mau dipakai di header)
  const hero = $("#heroImg");
  if (hero) hero.src = baseImg;

  // ===== Generator daftar restoran (menu sama semua, gambar sama semua) =====
  const vendorNames = [
    "Pak Yanto","Mbak Nia","Pak Darto","Bu Darti","Cak Broto","Bu Sri",
    "Madu Lestari","Rica Pedas","Lombok Ijo","Bumbu Rujak","Sambal Matah",
    "Mak Joss","Ndeso Roso","Kang Mas","Bu Narti","Pojok Rasa",
  ];

  function genList(n = 18) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const v = vendorNames[i % vendorNames.length];
      const distM = 80 + (i * 35) % 620;
      const priceLow  = 9 + (i * 2) % 12;
      const priceHigh = priceLow + 12 + (i % 6);
      const etaMin    = 22 + (i * 3) % 15;
      const rating    = (45 + (i % 5)) / 10;
      out.push({
        id: `r${i+1}`,
        name: `${baseTitle} ${v}`,
        img: baseImg,                       // ⟵ SELALU pakai foto rekomendasi
        dist: `${distM} m`,
        price: `${priceLow}–${priceHigh} ribu`,
        eta: `${etaMin} menit`,
        rating
      });
    }
    return out;
  }

  let RESTOS = genList(18);

  // ===== Render list (semua <img> menggunakan baseImg) =====
  const list = $("#shopList");
  renderList(RESTOS);

  function renderList(items){
    list.innerHTML = items.map(it => `
      <article class="item" data-id="${it.id}">
        <div class="thumb">
          <img src="${baseImg}" alt="${it.name}" loading="lazy">
        </div>
        <div class="meta">
          <p class="title">${it.name}</p>
          <p class="rating">
            <i class="fa-solid fa-star" style="color:#f59e0b"></i> ${it.rating.toFixed(1)}
          </p>
          <p class="small">${it.dist} &nbsp;|&nbsp; ${it.price} &nbsp;|&nbsp; ${it.eta}</p>
        </div>
      </article>
    `).join("");
  }

  // ===== Filter chip (di dalam card) =====
  $("#chipDistance")?.addEventListener("click", () => {
    const sorted = [...RESTOS].sort((a,b) => parseInt(a.dist) - parseInt(b.dist));
    renderList(sorted);
  });
  $("#chipSort")?.addEventListener("click", () => {
    const firstNum = s => parseInt((s.match(/\d+/)||["0"])[0], 10);
    const sorted = [...RESTOS].sort((a,b) => firstNum(a.price) - firstNum(b.price));
    renderList(sorted);
  });

  // ===== Back & Notify =====
  $("#btnBack")?.addEventListener("click", () => history.back());

  const modal = $("#modalNotify");
  $("#btnAlarm")?.addEventListener("click", () => modal.classList.add("show"));
  $("#closeNotify")?.addEventListener("click", () => modal.classList.remove("show"));
  $("#cancelNotify")?.addEventListener("click", () => modal.classList.remove("show"));
  modal?.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("show"); });

  $("#saveNotify")?.addEventListener("click", () => {
    const hh = Math.max(0, Math.min(23, parseInt(document.querySelector("#hh").value||"0",10)));
    const mm = Math.max(0, Math.min(59, parseInt(document.querySelector("#mm").value||"0",10)));
    const note = { at:`${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}`, hero: baseImg, title: baseTitle, createdAt:new Date().toISOString() };
    try{
      const key = "captfood:notify";
      const prev = JSON.parse(localStorage.getItem(key)||"[]");
      prev.push(note);
      localStorage.setItem(key, JSON.stringify(prev));
    }catch(e){ console.warn("localStorage error", e); }
    modal?.classList.remove("show");
    alert(`Siap! Pengingat pukul ${note.at} untuk ${baseTitle} tersimpan.`);
  });
});
