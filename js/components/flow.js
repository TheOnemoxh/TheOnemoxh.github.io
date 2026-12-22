import { html } from "../lib/dom.js";

// The project's architecture as a left-to-right sequence of stages.
export const flow = (project, { compact = false } = {}) => html`
  <ol class="flow${compact ? " compact" : ""}" aria-label="Arquitectura de ${project.name}">
    ${project.flow.map((s) => html`<li><strong>${s.label}</strong><span>${s.detail}</span></li>`)}
  </ol>`;
