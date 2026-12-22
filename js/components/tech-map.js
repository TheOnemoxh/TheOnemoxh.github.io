// The hero picture: a wiring map between the projects (left) and the
// technologies they share (right). Hovering or focusing a node lights its links.
import { escape } from "../lib/dom.js";
import { techUsage } from "../lib/data.js";

const SVG = "http://www.w3.org/2000/svg";

export function renderTechMap(figure, projects, onOpen) {
  const svg = figure.querySelector("svg");
  const caption = figure.querySelector("figcaption");
  const usage = techUsage(projects);
  const everywhere = usage.filter((t) => t.users.length === projects.length).map((t) => t.name);
  const techs = usage.filter((t) => t.users.length >= 2 && t.users.length < projects.length);
  caption.textContent = everywhere.length
    ? `Cada línea une un proyecto con una tecnología que usa. Presentes en los ${projects.length}: ${everywhere.join(" y ")}.`
    : "Cada línea une un proyecto con una tecnología que usa.";

  let active = null;
  let drawn = false;

  function draw() {
    const W = svg.clientWidth || 600;
    const row = W < 480 ? 36 : 42;
    const H = Math.max(projects.length, techs.length) * row;
    const lw = Math.min(W * 0.44, 200);
    const rw = Math.min(W * 0.34, 156);
    const rx = W - rw;
    const yOf = (i, n) => (H / n) * (i + 0.5);
    const py = new Map(projects.map((p, i) => [p.slug, yOf(i, projects.length)]));
    const ty = new Map(techs.map((t, i) => [t.name, yOf(i, techs.length)]));
    const h = row - 10;

    let edges = "";
    for (const t of techs) {
      for (const p of t.users) {
        const y1 = py.get(p.slug), y2 = ty.get(t.name), mx = (lw + rx) / 2;
        edges += `<path class="edge" data-p="${escape(p.slug)}" data-t="${escape(t.name)}" d="M${lw},${y1} C${mx},${y1} ${mx},${y2} ${rx},${y2}"/>`;
      }
    }
    const pNodes = projects.map((p) => {
      const y = py.get(p.slug);
      return `<g class="node" tabindex="0" role="link" aria-label="Abrir ${escape(p.name)}" data-p="${escape(p.slug)}">
        <rect x="0" y="${y - h / 2}" width="${lw}" height="${h}" rx="${h / 2}"/>
        <circle class="dot" cx="${lw}" cy="${y}" r="4"/>
        <text x="${W < 480 ? 10 : 14}" y="${y + 5}">${escape(p.name)}</text></g>`;
    }).join("");
    const tNodes = techs.map((t) => {
      const y = ty.get(t.name);
      return `<g class="node" tabindex="0" aria-label="${escape(t.name)}, usada en ${t.users.length} proyectos" data-t="${escape(t.name)}">
        <rect x="${rx}" y="${y - h / 2}" width="${rw}" height="${h}" rx="${h / 2}"/>
        <circle class="dot" cx="${rx}" cy="${y}" r="4"/>
        <text x="${rx + (W < 480 ? 10 : 14)}" y="${y + 5}">${escape(t.name)} <tspan class="tech-label">${t.users.length}</tspan></text></g>`;
    }).join("");

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("height", H);
    svg.innerHTML = `<g>${edges}</g>${pNodes}${tNodes}`;
    if (!drawn) {
      drawn = true;
      svg.querySelectorAll(".edge").forEach((e, i) => {
        e.style.setProperty("--len", String(Math.ceil(e.getTotalLength())));
        e.style.setProperty("--d", String(i * 18));
      });
      svg.querySelectorAll(".node").forEach((n, i) => n.style.setProperty("--d", String(i * 40)));
      figure.classList.add("drawing");
      setTimeout(() => figure.classList.remove("drawing"), 3200);
    }
    if (active) light(active);
  }

  function light(node) {
    active = node;
    figure.classList.add("active");
    const p = node?.dataset.p, t = node?.dataset.t;
    for (const e of svg.querySelectorAll(".edge")) {
      const on = (p && e.dataset.p === p) || (t && e.dataset.t === t);
      e.classList.toggle("on", Boolean(on));
      if (on) {
        svg.querySelector(`.node[data-p="${CSS.escape(e.dataset.p)}"]`)?.classList.add("on");
        svg.querySelector(`.node[data-t="${CSS.escape(e.dataset.t)}"]`)?.classList.add("on");
      }
    }
    node.classList.add("on");
  }

  function clear() {
    active = null;
    figure.classList.remove("active");
    svg.querySelectorAll(".on").forEach((el) => el.classList.remove("on"));
  }

  const nodeOf = (e) => e.target.closest?.(".node");
  svg.addEventListener("pointerover", (e) => { const n = nodeOf(e); if (n) { clear(); light(n); } });
  svg.addEventListener("pointerleave", clear);
  svg.addEventListener("focusin", (e) => { const n = nodeOf(e); if (n) { clear(); light(n); } });
  svg.addEventListener("focusout", clear);
  svg.addEventListener("click", (e) => { const n = nodeOf(e); if (n?.dataset.p) onOpen(n.dataset.p); });
  svg.addEventListener("keydown", (e) => {
    const n = nodeOf(e);
    if (n?.dataset.p && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onOpen(n.dataset.p); }
  });

  const observer = new ResizeObserver(draw);
  observer.observe(svg);
  draw();
}
