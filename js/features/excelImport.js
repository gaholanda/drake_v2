export function excelDataParaPartes(value) {
  if (value instanceof Date) {
    return { ano: value.getFullYear(), mes: value.getMonth(), dia: value.getDate() };
  }
  if (typeof value === "string") {
    const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (match) {
      let ano = Number.parseInt(match[3], 10);
      if (ano < 100) ano += 2000;
      return { ano, mes: Number.parseInt(match[2], 10) - 1, dia: Number.parseInt(match[1], 10) };
    }
  }
  return null;
}

export function excelHoraParaPartes(value) {
  if (value instanceof Date) {
    return { hora: value.getHours(), minuto: value.getMinutes() };
  }
  if (typeof value === "number") {
    const totalMinutes = Math.round(value * 24 * 60);
    return { hora: Math.floor(totalMinutes / 60) % 24, minuto: totalMinutes % 60 };
  }
  if (typeof value === "string") {
    const match = value.trim().match(/^(\d{1,2}):(\d{2})/);
    if (match) return { hora: Number.parseInt(match[1], 10), minuto: Number.parseInt(match[2], 10) };
  }
  return null;
}
