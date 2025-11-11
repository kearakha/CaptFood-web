let currentFacing = "environment";
let streamRef = null;

const video   = document.getElementById("preview");
const hint    = document.getElementById("hint");
const flipBtn = document.getElementById("flipBtn");
const capBtn  = document.getElementById("captureBtn");
const canvas  = document.getElementById("canvas");

async function startCamera(){
  try{
    stopCamera();
    if (!("mediaDevices" in navigator)) {
      hint.textContent = "Browser tidak mendukung kamera.";
      return;
    }
    const constraints = { video: { facingMode: { ideal: currentFacing } }, audio:false };
    streamRef = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = streamRef;
    hint.textContent = "Kamera aktif — arahkan ke makanan";
  }catch(err){
    console.warn(err);
    hint.textContent = "Gagal membuka kamera. Gunakan HTTPS/localhost & izinkan akses.";
  }
}

function stopCamera(){
  if (streamRef){
    streamRef.getTracks().forEach(t => t.stop());
    streamRef = null;
  }
}

async function toggleCamera(){
  currentFacing = currentFacing === "environment" ? "user" : "environment";
  await startCamera();
}

function takeSnapshotAndRoute(){
  const w = video.videoWidth, h = video.videoHeight;
  if (!w || !h){
    alert("Kamera belum siap.");
    return;
  }
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, w, h);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
  try { sessionStorage.setItem("captfood:lastScan", dataUrl); } catch(_) {}

  window.location.href = "./hasilscan.html";
}

/* Bindings */
if (flipBtn) flipBtn.addEventListener("click", toggleCamera);
if (capBtn)  capBtn.addEventListener("click", takeSnapshotAndRoute);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopCamera(); else startCamera();
});

/* Init */
if ("mediaDevices" in navigator) startCamera();
else hint.textContent = "Browser tidak mendukung getUserMedia.";