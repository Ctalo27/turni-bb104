/** Regole per spostare un turno. Sono le stesse per lo spostamento a mano e per i consigli. */
import { fromKey, keyOf, addDays, fmt, isoWeekMonday, weekNumber, liveNow, liveTodayKey } from './date.js';
import { natHolName, isHol } from './festivita.js';
import { shiftsOf, lavora } from './turni.js';

export const SWITCH_MAX_FUTURE_WEEKS = 9;
export function switchMaxWeekKey(referenceK = liveTodayKey()) {
  return keyOf(addDays(isoWeekMonday(referenceK), SWITCH_MAX_FUTURE_WEEKS * 7));
}
export function isPPHol(k) {
  const dt = fromKey(k);
  return isHol(keyOf(addDays(dt, -1))) || isHol(keyOf(addDays(dt, 1)));
}
function iniziato(k) {
  const [h, m] = shiftsOf(k)[0].s.split(':').map(Number), inizio = fromKey(k);
  inizio.setHours(h, m, 0, 0);
  return inizio <= liveNow();
}
const no = reason => ({ allowed: false, reason });
export function switchPolicy(k, referenceK = liveTodayKey()) {
  const vietato = `⚠️ Switch non consentito il ${fmt(k)}:`;
  if (fromKey(k) < fromKey(referenceK)) return no(`${vietato} è un giorno già passato.`);
  if (k === referenceK && k === liveTodayKey() && iniziato(k)) {
    return no("⚠️ Switch non consentito oggi: l'orario del turno è già passato.");
  }
  if (isHol(k)) return no(`${vietato} ${natHolName(k)} è festivo.`);
  if (isPPHol(k)) return no(`${vietato} è giorno pre/post festivo.`);
  const distanza = Math.round((isoWeekMonday(k) - isoWeekMonday(referenceK)) / (7 * 864e5));
  if (distanza > SWITCH_MAX_FUTURE_WEEKS) {
    return no(`⚠️ Puoi richiedere switch al massimo fino alla Week ${weekNumber(switchMaxWeekKey(referenceK))}.`);
  }
  return { allowed: true, reason: '' };
}
/** quali giorni sono lavorati dopo gli spostamenti `[da, a]` indicati */
export function dopoScambi(mosse, prima = lavora) {
  return mosse.reduce((f, [from, to]) => k => (k === from ? false : k === to ? true : f(k)), prima);
}
export function projectedWorkStreak(fromK, toK, prima = lavora) {
  const works = dopoScambi([[fromK, toK]], prima), centro = fromKey(toK);
  let count = 1;
  for (const passo of [-1, 1]) {
    for (let i = 1; i <= 31 && works(keyOf(addDays(centro, i * passo))); i++) count++;
  }
  return count;
}
export function switchPairPolicy(fromK, toK, prima) {
  const streak = projectedWorkStreak(fromK, toK, prima);
  if (streak >= 6) return no(`⚠️ Switch non consentito: creerebbe ${streak} giorni consecutivi di lavoro.`);
  return { allowed: true, reason: '', streak };
}
