import { html, mount } from "../lib/dom.js";
import { about, number } from "../lib/format.js";

export function renderHero(root, { profile, projects, meta }) {
  const totals = meta?.totals;
  const ciGreen = projects.filter((p) => p.live?.ci?.conclusion === "success").length;
  const demos = projects.filter((p) => p.links.length > 0).length;
  const figures = [
    [String(projects.length), "sistemas completos, del diseño al despliegue"],
    totals && [about(totals.lines), "líneas de Python, Go, TypeScript y SQL"],
    totals && [number(totals.tests), "funciones de prueba automatizada"],
    [String(demos), "demos públicas para probar hoy"],
  ].filter(Boolean);

  mount(root, html`
    <div class="hero-id">
      ${profile.photo
        ? html`<img class="photo" src="${profile.photo}" alt="Foto de ${profile.name}">`
        : html`<div class="photo pending" role="note"><span><strong>Pendiente</strong><br>${profile.pending.photo}</span></div>`}
      <p class="hero-role">${profile.role}<br>${profile.education[0].school.split(",")[0]}</p>
    </div>
    <h1 id="top-title">${profile.name}</h1>
    <p class="lede">${profile.intro}</p>
    <dl class="figures">
      ${figures.map(([v, l]) => html`<div><dt>${l}</dt><dd>${v}</dd></div>`)}
    </dl>
    <div class="hero-actions">
      <a class="btn btn-primary" href="#proyectos">Ver los proyectos</a>
      ${profile.cv
        ? html`<a class="btn" href="${profile.cv}">Hoja de vida en PDF</a>`
        : html`<span class="btn" aria-disabled="true" title="${profile.pending.cv}">Hoja de vida en PDF (pendiente)</span>`}
    </div>
    ${ciGreen ? html`<p class="badge">Integración continua en verde en ${ciGreen} de ${projects.length} repositorios.</p>` : ""}
  `);
}
