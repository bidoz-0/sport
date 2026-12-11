/** Le jour calendaire du coureur dans son fuseau, rendu à minuit en heure locale de l'appareil (ce qu'attend le moteur). */
export function localToday(now = new Date(), timeZone = 'Europe/Paris'): Date {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t: string) => Number(parts.find(p => p.type === t)!.value);
  return new Date(get('year'), get('month') - 1, get('day'));
}
