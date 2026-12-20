export function formatDataHora(value) {
  if (!value) return "-";
  const date = typeof value?.toDate === "function" ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export function dataHoraMs(value) {
  const date = typeof value?.toDate === "function" ? value.toDate() : new Date(value);
  const milliseconds = date.getTime();
  return Number.isNaN(milliseconds) ? 0 : milliseconds;
}

export function toDatetimeLocalValue(value) {
  const date = typeof value?.toDate === "function" ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
