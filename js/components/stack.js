import { html, mount } from "../lib/dom.js";
import { techUsage } from "../lib/data.js";

export function renderStack(listRoot, practicesRoot, { projects }) {
  const usage = techUsage(projects).filter((t) => t.users.length >= 2);
  const max = projects.length;
  mount(listRoot, usage.map((t, i) => html`
    <li class="${i < 3 ? "top" : ""}">
      <span>${t.name}</span>
      <span class="bar" role="img" aria-label="${t.users.length} de ${max} proyectos"><span style="width:${(t.users.length / max) * 100}%"></span></span>
      <span class="n">${t.users.length}</span>
      <span class="who">${t.users.map((p) => p.name).join(", ")}</span>
    </li>`));

  const count = (fn) => projects.filter(fn).length;
  const practices = [
    ["Pruebas automáticas", `En los ${max} proyectos, contra bases de datos y colas reales cuando importa.`],
    ["Integración continua", `${count((p) => p.live?.ci?.conclusion === "success")} repositorios con CI en verde en GitHub Actions: lint, tipos, pruebas y auditoría de dependencias.`],
    ["Contenedores", `Los ${count((p) => p.stack.includes("Docker"))} se levantan con Docker; uno incluye manifiestos de Kubernetes.`],
    ["Medir antes de afirmar", "Benchmarks, evaluaciones con datos sembrados, pruebas de carga y de caos, con sus resultados publicados en cada README."],
    ["Seguridad desde el diseño", "Modelos de amenazas, privacidad de datos personales, secretos fuera del código y escaneo de vulnerabilidades."],
  ];
  mount(practicesRoot, practices.map(([t, d]) => html`<li><strong>${t}</strong><span>${d}</span></li>`));
}
