import { html, mount } from "../lib/dom.js";
import { date } from "../lib/format.js";

// Latest commits across every repository, newest first. Comes from data/meta.json.
export function renderActivity(listRoot, stampRoot, { projects, meta }) {
  if (!meta) {
    mount(listRoot, html`<li>Los datos de actividad todavía no se han generado.</li>`);
    return;
  }
  const items = projects
    .flatMap((p) => (p.live?.recent ?? []).map((c) => ({ ...c, project: p })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  mount(listRoot, items.map((c) => html`
    <li>
      <time datetime="${c.date}">${date(c.date)}</time>
      <a class="repo" href="#p-${c.project.slug}">${c.project.name}</a>
      <span>${c.message}</span>
    </li>`));
  stampRoot.textContent = `Datos tomados de los repositorios el ${date(meta.generatedAt)}.`;
}
