const money = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
});
export const formatMoney = (n: number) => money.format(n);

const pad = (n: number) => String(n).padStart(2, '0');

// "10:10am 26/10/26" (formato del diseño de cocina)
export function formatStamp(date: Date) {
  if (Number.isNaN(date.getTime())) return '—';
  const h = date.getHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? 'am' : 'pm';
  return `${h12}:${pad(date.getMinutes())}${suffix} ${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${String(date.getFullYear()).slice(-2)}`;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// Devuelve solo el valor ("8 minutos"); el diseño pone "Creado hace" en otra línea.
export function formatElapsed(date: Date, now = Date.now()) {
  if (Number.isNaN(date.getTime())) return '—';
  const minutes = Math.max(0, Math.floor((now - date.getTime()) / 60000));
  if (minutes < 1) return 'menos de 1 minuto';
  if (minutes < 60) return plural(minutes, 'minuto', 'minutos');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return plural(hours, 'hora', 'horas');
  return plural(Math.floor(hours / 24), 'día', 'días');
}
