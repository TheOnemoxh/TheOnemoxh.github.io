// Small DOM helpers. Every value interpolated with `html` is escaped unless it
// was produced by `html` itself or wrapped in `raw`, so data from JSON files
// (commit messages, project texts) can never inject markup.

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

class Safe {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}

export const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

export const raw = (value) => new Safe(String(value));

const part = (value) => {
  if (value instanceof Safe) return value.value;
  if (Array.isArray(value)) return value.map(part).join("");
  if (value === null || value === undefined || value === false) return "";
  return escape(value);
};

export function html(strings, ...values) {
  return new Safe(strings.reduce((out, s, i) => out + s + (i < values.length ? part(values[i]) : ""), ""));
}

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function mount(target, content) {
  const el = typeof target === "string" ? $(target) : target;
  if (el) el.innerHTML = part(content);
  return el;
}

// Only http(s) links from our own data files are rendered as links.
export const safeUrl = (url) => (/^https:\/\//.test(url ?? "") ? url : null);
