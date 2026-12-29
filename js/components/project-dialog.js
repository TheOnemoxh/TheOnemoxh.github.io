// Detail view of one project, opened from #p-<slug> so each one can be linked.
import { html, mount, safeUrl } from "../lib/dom.js";
import { date } from "../lib/format.js";
import { flow } from "./flow.js";

export function createProjectDialog(dialog, projects) {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  let returnFocus = null;

  function body(p) {
    const links = p.links.map((l) => ({ ...l, url: safeUrl(l.url) })).filter((l) => l.url);
    const live = p.live;
    return html`
      <header class="detail-head">
        <h2 id="detail-title">${p.name}</h2>
        <button type="button" class="detail-close" aria-label="Cerrar" data-close>×</button>
      </header>
      <div class="detail-body">
        <div class="detail-intro">
          <div>
            <p class="lede">${p.tagline}</p>
          </div>
          <div>
            <p>${p.problem}</p>
            <p>${p.summary}</p>
          </div>
        </div>
        <div class="hero-actions">
            ${links.map((l) => html`<a class="btn btn-primary" href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`)}
            ${p.public ? html`<a class="btn" href="https://github.com/${p.repo}" target="_blank" rel="noopener">Ver el código en GitHub</a>` : html`<span class="badge">El código está en un repositorio privado de GitHub.</span>`}
          </div>
        <section>
          <h4>Cómo fluye</h4>
          ${flow(p)}
        </section>
        <section>
          <h4>Decisiones que lo hacen sólido</h4>
          <ul class="highlights">${p.highlights.map((h) => html`<li><strong>${h.title}</strong>${h.text}</li>`)}</ul>
        </section>
        ${p.media.demo || p.media.gallery.length ? html`
          <section>
            <h4>Cómo se ve</h4>
            <div class="gallery">
              ${p.media.demo ? html`<figure class="wide"><img data-src="${p.media.demo}" alt="${p.media.demoAlt}" width="960" height="600"><figcaption>${p.media.demoAlt}</figcaption></figure>` : ""}
              ${p.media.gallery.map((g) => html`<figure><img data-src="${g.src}" alt="${g.alt}"><figcaption>${g.alt}</figcaption></figure>`)}
            </div>
          </section>` : ""}
        <section class="stack-grid">
          <div>
            <h4>Tecnologías</h4>
            <ul class="chips">${p.stack.map((t) => html`<li class="chip">${t}</li>`)}</ul>
          </div>
          <div>
            <h4>Prácticas de ingeniería</h4>
            <ul class="chips">${p.quality.map((q) => html`<li class="chip">${q}</li>`)}</ul>
          </div>
        </section>
        ${p.status ? html`<p class="note">${p.status}</p>` : ""}
        ${p.note ? html`<p class="note">${p.note}</p>` : ""}
        ${live?.recent?.length ? html`
          <section>
            <h4>Últimos cambios en el repositorio</h4>
            <ul class="commits">${live.recent.map((c) => html`<li><time datetime="${c.date}">${date(c.date)}</time><span>${c.message}</span></li>`)}</ul>
          </section>` : ""}
      </div>`;
  }

  function open(slug) {
    const p = bySlug.get(slug);
    if (!p) return;
    if (!dialog.open) returnFocus = document.activeElement;
    mount(dialog, body(p));
    // Load images only when the detail opens: the GIFs are heavy.
    dialog.querySelectorAll("img[data-src]").forEach((img) => { img.src = img.dataset.src; });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function close() {
    if (!dialog.open || dialog.classList.contains("closing")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { dialog.close(); return; }
    dialog.classList.add("closing");
    const done = () => { dialog.classList.remove("closing"); dialog.close(); };
    dialog.addEventListener("animationend", done, { once: true });
    setTimeout(() => { if (dialog.classList.contains("closing")) done(); }, 400);
  }
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-close]")) close();
  });
  dialog.addEventListener("close", () => {
    if (location.hash.startsWith("#p-")) history.replaceState(null, "", location.pathname + location.search);
    returnFocus?.focus?.();
  });

  function route() {
    const m = location.hash.match(/^#p-([a-z0-9-]+)$/);
    if (m) open(m[1]); else close();
  }
  window.addEventListener("hashchange", route);
  return { route, open: (slug) => { location.hash = `p-${slug}`; } };
}
