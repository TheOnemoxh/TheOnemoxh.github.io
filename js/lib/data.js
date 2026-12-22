// Loads the site's data files. Content lives in /data, never in components.

async function load(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`No se pudo cargar ${path} (${res.status})`);
  return res.json();
}

export async function loadSite() {
  const [profile, areas, index, meta] = await Promise.all([
    load("data/profile.json"),
    load("data/areas.json"),
    load("data/projects/index.json"),
    load("data/meta.json").catch(() => null),
  ]);
  const projects = await Promise.all(index.map((slug) => load(`data/projects/${slug}.json`)));
  for (const p of projects) p.live = meta?.repos?.[p.slug] ?? null;
  return { profile, areas, projects, meta };
}

// How many projects use each technology, most used first.
export function techUsage(projects) {
  const map = new Map();
  for (const p of projects) {
    for (const t of p.stack) {
      if (!map.has(t)) map.set(t, []);
      map.get(t).push(p);
    }
  }
  return [...map.entries()]
    .map(([name, users]) => ({ name, users }))
    .sort((a, b) => b.users.length - a.users.length || a.name.localeCompare(b.name));
}
