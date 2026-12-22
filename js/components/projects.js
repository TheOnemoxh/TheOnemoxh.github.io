import { $$, html, mount } from "../lib/dom.js";
import { projectCard } from "./project-card.js";

export function renderProjects(listRoot, filterRoot, { projects, areas }) {
  const label = (id) => areas.find((a) => a.id === id)?.label ?? id;
  mount(listRoot, projects.map((p) => projectCard(p, label)));

  const used = areas.filter((a) => projects.some((p) => p.areas.includes(a.id)));
  mount(filterRoot, html`
    <button type="button" id="filter-all" data-area="" aria-pressed="true">Todos (${projects.length})</button>
    ${used.map((a) => html`<button type="button" id="filter-${a.id}" data-area="${a.id}" aria-pressed="false">${a.label}</button>`)}
  `);

  filterRoot.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const area = btn.dataset.area;
    const apply = () => {
      $$("button", filterRoot).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      $$(".card", listRoot).forEach((card) => {
        card.hidden = Boolean(area) && !card.dataset.areas.split(" ").includes(area);
      });
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !calm) document.startViewTransition(apply); else apply();
  });
}
