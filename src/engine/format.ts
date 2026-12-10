const pad2 = (n: number) => String(n).padStart(2, '0');

/** 4.7 -> "4:42" (min/km). */
export function formatPace(minPerKm: number): string {
  const total = Math.round(minPerKm * 60);
  return Math.floor(total / 60) + ':' + pad2(total % 60);
}

/** 47.5 -> "47:30", 95 -> "1:35:00". */
export function formatTime(min: number): string {
  const total = Math.round(min * 60);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return h ? h + ':' + pad2(m) + ':' + pad2(s) : m + ':' + pad2(s);
}

/** 7.5 -> "7 h 30". */
export function formatHours(hours: number): string {
  const total = Math.round(hours * 60);
  return Math.floor(total / 60) + ' h ' + pad2(total % 60);
}
