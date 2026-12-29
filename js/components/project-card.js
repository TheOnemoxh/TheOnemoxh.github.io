import { html, safeUrl } from "../lib/dom.js";
import { flow } from "./flow.js";

export function projectCard(project, areaLabel) {
  const media = project.media.cover
    ? html`<img src="${project.media.cover}" alt="${project.media.coverAlt}" loading="lazy" width="1200" height="675">`
    : flow(project, { compact: true });
  // Shortcuts, so nobody has to open the detail to reach the demo or the code.
  const links = [
    project.links[0] && [project.links[0].short ?? "Demo", safeUrl(project.links[0].url)],
    project.public && ["Código", `https://github.com/${project.repo}`],
  ].filter((l) => l && l[1]);
  return html`
    <li class="card" id="card-${project.slug}" data-areas="${project.areas.join(" ")}" style="view-transition-name: card-${project.slug}">
      <div class="card-media">${media}</div>
      <div class="card-body">
        <h3>${project.name}</h3>
        <p class="card-tagline">${project.tagline}</p>
        <dl class="figures">
          ${project.figures.map((f) => html`<div><dt>${f.label}</dt><dd>${f.value}</dd></div>`)}
        </dl>
        <ul class="chips" aria-label="Tecnologías">${project.stack.slice(0, 6).map((t) => html`<li class="chip">${t}</li>`)}</ul>
        <div class="card-foot">
          <span class="badge">${project.areas.map(areaLabel).join(", ")}</span>
          ${links.map(([label, url]) => html`<a class="card-link" href="${url}" target="_blank" rel="noopener" aria-label="${label} de ${project.name}">${label}</a>`)}
          <a class="btn" href="#p-${project.slug}">Cómo funciona</a>
        </div>
      </div>
    </li>`;
}
