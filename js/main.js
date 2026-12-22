// Entry point: load the data, then render each section into its slot.
import { $ } from "./lib/dom.js";
import { loadSite } from "./lib/data.js";
import { renderHero } from "./components/hero.js";
import { renderTechMap } from "./components/tech-map.js";
import { renderProjects } from "./components/projects.js";
import { createProjectDialog } from "./components/project-dialog.js";
import { renderStack } from "./components/stack.js";
import { renderActivity } from "./components/activity.js";
import { renderProfile, renderContact } from "./components/profile.js";

async function start() {
  const site = await loadSite();
  const dialog = createProjectDialog($("#detail"), site.projects);

  renderHero($("#hero-text"), site);
  renderTechMap($("#map"), site.projects, dialog.open);
  renderProjects($("#project-list"), $("#filters"), site);
  renderStack($("#usage"), $("#practices"), site);
  renderActivity($("#activity"), $("#activity-stamp"), site);
  renderProfile($("#profile"), site);
  renderContact($("#contact-body"), site);
  if (site.meta) $("#updated").textContent = `Actualizado a partir de los repositorios el ${new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(new Date(site.meta.generatedAt))}.`;

  dialog.route();
}

start().catch((err) => {
  const box = $("#load-error");
  box.hidden = false;
  box.textContent = `No se pudo cargar el contenido: ${err.message}. Abre la página desde un servidor web (por ejemplo, python3 -m http.server).`;
});
