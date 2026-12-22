import { html, mount, safeUrl } from "../lib/dom.js";

const pending = (text) => html`<p class="pending"><strong>Pendiente:</strong> ${text}</p>`;

export function renderProfile(root, { profile }) {
  const p = profile.pending;
  mount(root, html`
    <div>
      <h3>Formación</h3>
      ${profile.education.map((e) => html`
        <div class="edu">
          <strong>${e.degree}</strong>
          <span>${e.school}</span><br>
          <span class="badge">${e.place}</span>
          ${e.period ? html`<br><span class="badge">${e.period}</span>` : pending(p.period)}
        </div>`)}
    </div>
    <div>
      <h3>Experiencia</h3>
      ${profile.experience.length
        ? profile.experience.map((x) => html`<div class="edu"><strong>${x.role}</strong><span>${x.org}</span><br><span class="badge">${x.period}</span></div>`)
        : pending(p.experience)}
      <h3>Idiomas</h3>
      ${profile.languages?.length ? html`<ul class="chips">${profile.languages.map((l) => html`<li class="chip">${l}</li>`)}</ul>` : pending(p.languages)}
    </div>`);
}

export function renderContact(root, { profile }) {
  const p = profile.pending;
  const gh = safeUrl(profile.github);
  mount(root, html`
    <div class="contact-list">
      ${gh ? html`<a class="btn" href="${gh}" target="_blank" rel="noopener">GitHub: ${profile.githubUser}</a>` : ""}
      ${profile.linkedin ? html`<a class="btn" href="${safeUrl(profile.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ""}
      ${profile.email ? html`<span class="btn">${profile.email}</span>` : ""}
    </div>
    ${profile.email ? "" : pending(p.email)}
    ${profile.linkedin ? "" : pending(p.linkedin)}`);
}
