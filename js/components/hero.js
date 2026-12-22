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
      ${profile.photo ? html`<img class="photo" src="${profile.photo}" alt="Foto de ${profile.name}" width="96" height="96">` : ""}
      <p class="hero-role">${profile.role}<br>${profile.education[0].school.split(",")[0]}</p>
    </div>
    <h1 id="top-title">${profile.name}</h1>
    <p class="lede">${profile.intro}</p>
    ${profile.seeking ? html`<p class="hero-seeking">${profile.seeking}</p>` : ""}
    <dl class="figures">
      ${figures.map(([v, l]) => html`<div><dt>${l}</dt><dd>${v}</dd></div>`)}
    </dl>
    <div class="hero-actions">
      <a class="btn btn-primary" href="#proyectos">Ver los proyectos</a>
      ${profile.cv ? html`<a class="btn" href="${profile.cv}" target="_blank" rel="noopener">Hoja de vida en PDF</a>` : ""}
      ${profile.email ? html`<a class="btn" href="#contacto">Contacto</a>` : ""}
    </div>
    ${ciGreen ? html`<p class="badge">Integración continua en verde en ${ciGreen} de ${projects.length} repositorios.</p>` : ""}
  `);
}
