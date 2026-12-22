import { html, mount } from "../lib/dom.js";
import { techUsage } from "../lib/data.js";

// A strip with every technology used across the projects, scrolling sideways.
export function renderMarquee(root, { projects }) {
  const names = techUsage(projects).map((t) => t.name);
  const list = (hidden) => names.map((n) => html`<li${hidden ? html` aria-hidden="true"` : ""}>${n}</li>`);
  mount(root, html`<ul class="marquee-track" aria-label="Tecnologías usadas en los proyectos">${list(false)}${list(true)}</ul>`);
}
