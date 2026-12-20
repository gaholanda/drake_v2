const cache = new Map();

export async function loadTemplate(name) {
  if (cache.has(name)) return cache.get(name);
  const response = await fetch(`../templates/${name}.html`);
  if (!response.ok) throw new Error(`Template não encontrado: ${name}`);
  const html = await response.text();
  cache.set(name, html);
  return html;
}

export async function renderTemplate(name, target, replacements = {}) {
  let html = await loadTemplate(name);
  Object.entries(replacements).forEach(([key, value]) => {
    html = html.replaceAll(`{{${key}}}`, value);
  });
  target.innerHTML = html;
}
