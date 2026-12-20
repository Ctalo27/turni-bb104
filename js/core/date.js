/** Date e chiavi «anno-mese-giorno» usate in tutta l'app e nei dati salvati. */
import { DF, MS } from '../config/turnazioni.js';

/** l'unico punto che legge l'ora: i collaudi lo sostituiscono per fissare la data */
export const orologio = { ora: () => new Date() };
export const liveNow = () => orologio.ora();
export const liveTodayKey = () => keyOf(liveNow());

export function key(y, m, d) { return `${y}-${m}-${d}`; }
export function fromKey(k) { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
export function keyOf(dt) { return key(dt.getFullYear(), dt.getMonth() + 1, dt.getDate()); }
export function addDays(dt, n) { return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n); }
export function fmt(k) { const d = fromKey(k); return `${DF[d.getDay()]} ${d.getDate()} ${MS[d.getMonth()]}`; }
export const pad2 = n => String(n).padStart(2, '0');
export function weekStart(dt) { return addDays(dt, -dt.getDay()); }
export function sameWeek(a, b) { return weekStart(fromKey(a)).getTime() === weekStart(fromKey(b)).getTime(); }
/** la domenica apre la settimana che segue */
export function isoWeekMonday(k) {
  const dt = fromKey(k);
  return addDays(dt, dt.getDay() === 0 ? 1 : 1 - dt.getDay());
}
export function weekNumber(k) {
  const monday = isoWeekMonday(k);
  const u = new Date(Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate()));
  u.setUTCDate(u.getUTCDate() + 4 - (u.getUTCDay() || 7));
  const y0 = new Date(Date.UTC(u.getUTCFullYear(), 0, 1));
  return Math.ceil(((u - y0) / 864e5 + 1) / 7);
}
