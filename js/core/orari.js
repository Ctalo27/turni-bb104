/** Orari rispetto ad adesso: turno in corso, prossimo turno, turni che restano. */
import { fromKey, keyOf, addDays, key, liveNow, pad2 } from './date.js';
import { state, stateK, shiftsOf } from './turni.js';

/** inizio e fine di un turno nel giorno dato; se finisce prima di iniziare scavalca la mezzanotte */
function intervallo(giorno, turno) {
  const [a, b] = turno.s.split(':').map(Number), [c, d] = turno.e.split(':').map(Number);
  const alle = (h, m, piu = 0) => new Date(giorno.getFullYear(), giorno.getMonth(), giorno.getDate() + piu, h, m, 0);
  const start = alle(a, b);
  let end = alle(c, d);
  if (end <= start) end = alle(c, d, 1);
  return { start, end };
}
export function getNextShiftStart() {
  const now = liveNow();
  for (let i = 0; i <= 14; i++) {
    const dt = addDays(now, i), st = stateK(keyOf(dt));
    if (!st.work) continue;
    for (const shift of shiftsOf(st.k)) {
      const { start } = intervallo(dt, shift);
      if (start > now) return { start, k: st.k, shift };
    }
  }
  return null;
}
/** guarda anche ieri: i turni di notte finiscono il giorno dopo */
export function findOngoing() {
  const now = liveNow();
  for (const k of [keyOf(addDays(now, -1)), keyOf(now)]) {
    if (!stateK(k).work) continue;
    for (const shift of shiftsOf(k)) {
      const { start, end } = intervallo(fromKey(k), shift);
      if (now >= start && now < end) return { end, shift, k };
    }
  }
  return null;
}
export function fmtCountdown(ms) {
  if (ms <= 0) return null;
  const totale = Math.floor(ms / 60000), h = Math.floor(totale / 60), m = totale % 60;
  if (h === 0) return `tra ${m} min`;
  return m > 0 ? `tra ${h}h ${m}m` : `tra ${h}h`;
}
/** conto alla rovescia verso un inizio: usa i giorni di calendario, non blocchi di 24 ore */
export function fmtCountdownDate(start) {
  const now = liveNow(), ms = start - now;
  if (ms <= 0) return null;
  const mezzanotte = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const giorni = Math.round((mezzanotte(start) - mezzanotte(now)) / 864e5);
  if (giorni === 0) return fmtCountdown(ms);
  if (giorni > 1) return `tra ${giorni} giorni`;
  return `${start.getHours() < 7 ? 'Stanotte' : 'Domani'} lavori alle ${pad2(start.getHours())}:${pad2(start.getMinutes())}`;
}
export function turnoFinito(k) {
  return shiftsOf(k).every(t => intervallo(fromKey(k), t).end <= liveNow());
}
export function remainingShiftsMonth() {
  const now = liveNow(), y = now.getFullYear(), m = now.getMonth() + 1, ultimo = new Date(y, m, 0).getDate();
  let restano = 0;
  for (let d = now.getDate(); d <= ultimo; d++) {
    if (state(y, m, d).work && !(d === now.getDate() && turnoFinito(key(y, m, d)))) restano++;
  }
  return restano;
}
