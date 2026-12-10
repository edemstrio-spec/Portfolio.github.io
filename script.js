// ===== OLDALVÁLTÁS (#oldal1, #oldal2, #oldal3) =====
const pages = [...document.querySelectorAll(".page")];
const tabs = [...document.querySelectorAll(".tab")];
const prevBtn = document.getElementById("prevPage");
const nextBtn = document.getElementById("nextPage");

function showPage() {
  let i = pages.findIndex(p => "#" + p.id === location.hash);
  if (i < 0) i = 0;
  pages.forEach((p, n) => p.classList.toggle("active", n === i));
  document.querySelectorAll("video").forEach(v => v.pause()); // oldalváltáskor álljon meg a videó
  tabs.forEach((t, n) => t.classList.toggle("active", n === i));
  tabs[i].scrollIntoView({ inline: "center", block: "nearest" }); // mobilon látszódjon az aktív fül
  prevBtn.classList.toggle("hidden", i === 0);
  nextBtn.classList.toggle("hidden", i === pages.length - 1);
  prevBtn.href = "#" + (pages[i - 1]?.id || pages[0].id);
  nextBtn.href = "#" + (pages[i + 1]?.id || pages[i].id);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
window.addEventListener("hashchange", showPage);
showPage();

// ===== TÉMA =====
const themeBtn = document.getElementById("themeToggle");
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtn.textContent = t === "light" ? "☀️" : "🌙";
  try { localStorage.setItem("theme", t); } catch (e) {}
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
setTheme(saved || "dark");
themeBtn.addEventListener("click", () =>
  setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light")
);

// ===== NAGYÍTÓ (lightbox) =====
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbStage = document.getElementById("lbStage");
const lbCaption = document.getElementById("lbCaption");
const lbCount = document.getElementById("lbCount");
let items = [], current = 0;
let scale = 1, x = 0, y = 0;

function applyTransform() {
  lbImg.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  lbImg.classList.toggle("zoomed", scale > 1);
}
function resetZoom() { scale = 1; x = 0; y = 0; lbImg.style.transform = ""; lbImg.classList.remove("zoomed"); }

function openLightbox(list, index) {
  items = list; current = index;
  update();
  lb.classList.add("open");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  lb.classList.remove("open");
  lb.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  resetZoom();
}
function update() {
  const fig = items[current];
  const img = fig.querySelector("img");
  resetZoom();
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbCaption.textContent = fig.querySelector("figcaption")?.textContent || "";
  lbCount.textContent = `${current + 1} / ${items.length}`;
}
function go(step) {
  current = (current + step + items.length) % items.length;
  update();
}

// kattintás a képekre – az adott oldal képei között lehet lapozni
document.querySelectorAll(".gallery").forEach(gallery => {
  const figs = [...gallery.querySelectorAll(".item")];
  figs.forEach((fig, i) => fig.addEventListener("click", () => openLightbox(figs, i)));
});

document.getElementById("lbClose").addEventListener("click", closeLightbox);
document.getElementById("lbPrev").addEventListener("click", () => go(-1));
document.getElementById("lbNext").addEventListener("click", () => go(1));
lbStage.addEventListener("click", e => { if (e.target === lbStage) closeLightbox(); });

document.addEventListener("keydown", e => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") go(-1);
  if (e.key === "ArrowRight") go(1);
});

// nagyítás görgővel
lbStage.addEventListener("wheel", e => {
  e.preventDefault();
  scale = Math.min(5, Math.max(1, scale + (e.deltaY < 0 ? 0.25 : -0.25)));
  if (scale === 1) { x = 0; y = 0; }
  applyTransform();
}, { passive: false });

// dupla katt: 2.5x nagyítás / vissza
lbImg.addEventListener("dblclick", () => {
  if (scale > 1) resetZoom();
  else { scale = 2.5; applyTransform(); }
});

// mozgatás húzással, ha nagyítva van
let dragging = false, sx = 0, sy = 0;
lbImg.addEventListener("pointerdown", e => {
  if (scale === 1) return;
  dragging = true; sx = e.clientX - x; sy = e.clientY - y;
  lbImg.classList.add("dragging");
  lbImg.setPointerCapture(e.pointerId);
});
lbImg.addEventListener("pointermove", e => {
  if (!dragging) return;
  x = e.clientX - sx; y = e.clientY - sy;
  applyTransform();
});
lbImg.addEventListener("pointerup", () => { dragging = false; lbImg.classList.remove("dragging"); });

// mobilon húzás balra/jobbra = lapozás
let touchX = null;
lbStage.addEventListener("touchstart", e => { if (scale === 1) touchX = e.touches[0].clientX; });
lbStage.addEventListener("touchend", e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  touchX = null;
});

// ===== ÉVSZÁM =====
document.getElementById("year").textContent = new Date().getFullYear();
