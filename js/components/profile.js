import { html, mount, safeUrl } from "../lib/dom.js";

// Education, courses and languages. A field left empty in profile.json is not shown.
export function renderProfile(root, { profile }) {
  mount(root, html`
    <div>
      <h3>Carrera</h3>
      ${profile.education.map((e) => html`
        <div class="edu">
          <strong>${e.degree}</strong>
          <span>${e.school}</span><br>
          <span class="badge">${e.place}</span>
          ${e.period ? html`<br><span class="badge">${e.period}</span>` : ""}
          ${Number.isFinite(e.progress) ? html`
            <div class="progress" role="img" aria-label="${e.progress} % ${e.progressLabel}">
              <span style="width:${e.progress}%"></span>
            </div>
            <p class="badge"><strong class="progress-n">${e.progress} %</strong> ${e.progressLabel}</p>` : ""}
        </div>`)}
      ${profile.languages?.length ? html`
        <h3>Idiomas</h3>
        <ul class="chips">${profile.languages.map((l) => html`<li class="chip">${l}</li>`)}</ul>` : ""}
    </div>
    ${profile.courses?.length ? html`
      <div>
        <h3>Materias aprobadas relacionadas</h3>
        <ul class="chips">${profile.courses.map((c) => html`<li class="chip">${c}</li>`)}</ul>
      </div>` : ""}
    ${profile.experience?.length ? html`
      <div>
        <h3>Experiencia</h3>
        ${profile.experience.map((x) => html`<div class="edu"><strong>${x.role}</strong><span>${x.org}</span><br><span class="badge">${x.period}</span></div>`)}
      </div>` : ""}`);
}

export function renderContact(root, { profile }) {
  const gh = safeUrl(profile.github);
  const li = safeUrl(profile.linkedin);
  mount(root, html`
    ${profile.availability ? html`<p class="lede contact-note">${profile.availability}</p>` : ""}
    <div class="contact-list">
      ${profile.email ? html`<a class="btn btn-primary" href="mailto:${profile.email}">${profile.email}</a>` : ""}
      ${gh ? html`<a class="btn" href="${gh}" target="_blank" rel="noopener">GitHub: ${profile.githubUser}</a>` : ""}
      ${li ? html`<a class="btn" href="${li}" target="_blank" rel="noopener">LinkedIn</a>` : ""}
      ${profile.cv ? html`<a class="btn" href="${profile.cv}" target="_blank" rel="noopener">Hoja de vida en PDF</a>` : ""}
      ${profile.cvEn ? html`<a class="btn" href="${profile.cvEn}" target="_blank" rel="noopener" hreflang="en" lang="en">Resume in English (PDF)</a>` : ""}
    </div>`);
}
