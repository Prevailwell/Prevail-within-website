"use strict";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const menu = document.querySelector(".site-menu");
function closeMenu() { if (menu) menu.open = false; }
menu?.querySelectorAll("a, button").forEach(el => el.addEventListener("click", closeMenu));
document.addEventListener("click", e => { if (menu && !menu.contains(e.target)) closeMenu(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && menu?.open) { closeMenu(); menu.querySelector("summary")?.focus(); } });

document.querySelectorAll("[data-dialog]").forEach(button => {
  button.addEventListener("click", () => {
    const dialog = document.getElementById(button.dataset.dialog);
    if (dialog && typeof dialog.showModal === "function") {
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.addEventListener("close", () => {
        const focusTarget = button.closest(".site-menu") ? menu?.querySelector("summary") : button;
        focusTarget?.focus();
      }, { once: true });
    }
  });
});
document.querySelectorAll("dialog").forEach(dialog => {
  dialog.addEventListener("click", e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  });
});
document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

// Keep content visible without JavaScript or if motion is disabled.
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const entries = Array.from(document.querySelectorAll("[data-reveal]"));
  const observer = new IntersectionObserver(items => {
    items.forEach(item => {
      if (item.isIntersecting) {
        item.target.classList.add("in-view");
        observer.unobserve(item.target);
      }
    });
  }, { threshold: .08 });
  entries.forEach(el => observer.observe(el));
  document.documentElement.classList.add("motion-ready");
}

document.querySelectorAll("[data-quotes]").forEach(stage => {
  const quotes = Array.from(stage.querySelectorAll("[data-quote]"));
  const controls = stage.querySelector(".quote-controls");
  const pause = stage.querySelector("[data-pause]");
  const status = stage.querySelector("[data-status]");
  if (quotes.length < 2 || !controls || !pause || !status) return;
  let index = 0, paused = reducedMotion.matches, timer, onscreen = false, focused = false, hovered = false;
  controls.classList.add("is-ready");
  function show(i) {
    index = (i + quotes.length) % quotes.length;
    quotes.forEach((q, n) => { q.hidden = n !== index; q.classList.remove("quote-enter"); });
    quotes[index].classList.add("quote-enter");
    status.textContent = (index + 1) + " / " + quotes.length;
  }
  function sync() {
    clearInterval(timer);
    pause.textContent = paused ? "Play" : "Pause";
    pause.setAttribute("aria-label", paused ? "Play rotating quotes" : "Pause rotating quotes");
    if (!paused && onscreen && !focused && !hovered && !document.hidden) timer = setInterval(() => show(index + 1), 6500);
  }
  stage.querySelector("[data-prev]").addEventListener("click", () => { show(index - 1); sync(); });
  stage.querySelector("[data-next]").addEventListener("click", () => { show(index + 1); sync(); });
  pause.addEventListener("click", () => { paused = !paused; sync(); });
  stage.addEventListener("mouseenter", () => { hovered = true; sync(); });
  stage.addEventListener("mouseleave", () => { hovered = false; sync(); });
  stage.addEventListener("focusin", () => { focused = true; sync(); });
  stage.addEventListener("focusout", e => { if (!stage.contains(e.relatedTarget)) { focused = false; sync(); } });
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => { onscreen = entries[0].isIntersecting; sync(); }, { threshold: .25 }).observe(stage);
  }
  reducedMotion.addEventListener?.("change", e => { if (e.matches) paused = true; sync(); });
  sync();
});
