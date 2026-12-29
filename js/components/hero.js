import { html, mount } from "../lib/dom.js";
import { about, number } from "../lib/format.js";

const roundLines = (n) => Math.round(n / 1000) * 1000;

export function renderHero(root, { profile, projects, meta }) {
  const totals = meta?.totals;
  const ciGreen = projects.filter((p) => p.live?.ci?.conclusion === "success").length;
  const demos = projects.filter((p) => p.links.length > 0).length;
  const figures = [
    [projects.length, String(projects.length), "sistemas completos, del diseño al despliegue"],
    totals && [roundLines(totals.lines), about(totals.lines), "líneas de Python, Go, TypeScript y SQL"],
    totals && [totals.tests, number(totals.tests), "funciones de prueba automatizada"],
    [demos, String(demos), "proyectos con demo o reporte en línea"],
  ].filter(Boolean);

  root.classList.add("intro");
  mount(root, html`
    <div class="hero-id">
      ${profile.photo ? html`<img class="photo" src="${profile.photo}" alt="Foto de ${profile.name}" width="96" height="96">` : ""}
      <p class="hero-role"><strong>${profile.role}</strong><br>${profile.education[0].school.split(",")[0]}</p>
    </div>
    <h1 id="top-title">${profile.name}</h1>
    <p class="lede">${profile.intro}</p>
    ${profile.seeking ? html`<p class="hero-seeking">${profile.seeking}</p>` : ""}
    <dl class="figures">
      ${figures.map(([n, v, l]) => html`<div><dt>${l}</dt><dd data-count="${n}">${v}</dd></div>`)}
    </dl>
    <div class="hero-actions">
      <a class="btn btn-primary" href="#proyectos">Ver los proyectos</a>
      ${profile.cv ? html`<a class="btn" href="${profile.cv}" target="_blank" rel="noopener">Hoja de vida en PDF</a>` : ""}
      ${profile.email ? html`<a class="btn" href="#contacto">Escríbeme</a>` : ""}
    </div>
    ${ciGreen ? html`<p class="badge">Integración continua en verde en ${ciGreen} de ${projects.length} repositorios.</p>` : ""}
  `);
  [...root.children].forEach((el, i) => el.style.setProperty("--i", String(i)));
}
