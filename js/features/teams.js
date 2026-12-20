export function slugTime(nome) {
  return String(nome ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function iniciaisTime(nome) {
  return String(nome ?? "").trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

export function corTime(nome) {
  let hash = 0;
  for (const character of String(nome ?? "")) hash = (hash * 31 + character.charCodeAt(0)) % 360;
  return `hsl(${hash}, 55%, 45%)`;
}

export function escudoPath(nome) {
  const slug = slugTime(nome);
  return slug ? `../assets/img/escudos/${slug}.png` : null;
}
