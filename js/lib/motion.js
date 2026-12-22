// Page motion: header state, scroll progress, active nav link, scroll reveals,
// number count-ups and the pointer light on cards. Nothing here is needed to read
// the page: without JavaScript, or with reduced motion, everything is simply shown.
import { $, $$ } from "./dom.js";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initHeader() {
  const header = $(".site-header");
  const bar = $(".progress-bar");
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    header?.classList.toggle("solid", y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar?.style.setProperty("--p", max > 0 ? String(Math.min(1, y / max)) : "0");
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  const links = new Map($$(".nav a").map((a) => [a.getAttribute("href").slice(1), a]));
  const sections = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const navObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.removeAttribute("aria-current"));
      links.get(e.target.id)?.setAttribute("aria-current", "true");
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => navObserver.observe(s));
}

// Marks groups of elements to rise into view, staggered within their group.
export function initReveal(groups) {
  if (reduced() || !("IntersectionObserver" in window)) return;
  const items = [];
  for (const selector of groups) {
    $$(selector).forEach((el) => {
      const siblings = [...el.parentElement.children];
      el.style.setProperty("--i", String(Math.min(siblings.indexOf(el), 6)));
      el.classList.add("reveal");
      items.push(el);
    });
  }
  $$(".usage li, .progress").forEach((el) => { el.classList.add("grow"); items.push(el); });
  document.documentElement.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      el.classList.add("in");
      revealObserver.unobserve(el);
      // Hand the element back to its own hover styles once it has arrived.
      if (el.classList.contains("reveal")) {
        setTimeout(() => el.classList.remove("reveal", "in"), 1500);
      }
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach((el) => revealObserver.observe(el));
}

// Counts numbers up from zero once. The final text is already in the HTML.
export function countUp(root) {
  if (reduced()) return;
  const nf = new Intl.NumberFormat("es-CO");
  $$("[data-count]", root).forEach((el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const final = el.textContent;
    const start = performance.now();
    const dur = 1600;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - (1 - t) ** 4;
      el.textContent = nf.format(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  });
}

// A soft light that follows the pointer over each project card.
export function initCardLight(list) {
  list.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
}
