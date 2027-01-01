/** Motore dei turni: che cosa succede in un giorno, dati la turnazione e le modifiche salvate. */
import { PATTERN_ANCHOR, patternFor } from '../config/turnazioni.js';
import { key, fromKey } from './date.js';
import { natHolName } from './festivita.js';
import { M } from './archivio.js';

let cache = {}, liberati = new Set(), arrivati = new Set();
/** da chiamare dopo ogni modifica ai dati */
export function invalidate() {
  cache = {};
  liberati = new Set(M.switches.map(s => s.from));
  arrivati = new Set(M.switches.map(s => s.to));
}
export function baseWork(dt) {
  const diff = Math.round((dt - fromKey(PATTERN_ANCHOR)) / 864e5);
  const pattern = patternFor(M.patternId);
  if (diff < 0 || !pattern.length) return false;
  return pattern[Math.floor(diff / 7) % pattern.length][dt.getDay()] === 1;
}
export function shiftsOf(k) {
  return M.special[k]?.length ? M.special[k] : [{ ...M.defTime }];
}
export function calcDurH(t) {
  const [s1, s2] = t.s.split(':').map(Number), [e1, e2] = t.e.split(':').map(Number);
  const h = e1 + e2 / 60 - (s1 + s2 / 60);
  return h <= 0 ? h + 24 : h;
}
export const durH = k => shiftsOf(k).reduce((tot, t) => tot + calcDurH(t), 0);
export const tStr = k => shiftsOf(k).map(t => `${t.s}→${t.e}`).join(' + ');

function descrivi(k, dt) {
  const hol = natHolName(k), spec = M.special[k]?.length ? M.special[k] : null, doppio = spec?.length > 1;
  const bw = baseWork(dt);
  const giorno = (cls, work, lbl, extra) => ({ cls, work, k, dt, hol, lbl, spec, bw, ...extra });
  if (liberati.has(k)) return giorno('swout', false, 'Liberato', { spec: null, spostato: true });
  if (arrivati.has(k)) return giorno(doppio ? 'double' : 'swin', true, 'Turno spostato', { spostato: true });
  if (doppio) return giorno('double', true, 'Doppio turno');
  if (spec) return bw ? giorno('special', true, 'Orario speciale') : giorno('extra', true, 'Turno extra');
  if (hol) return bw ? giorno('wh', false, `${hol} · turno previsto, non lavori`) : giorno('hol', false, hol);
  return bw ? giorno('work', true, 'Turno') : giorno('rest', false, 'Riposo');
}
export function state(y, m, d) {
  const k = key(y, m, d);
  cache[k] ||= descrivi(k, new Date(y, m - 1, d));
  return cache[k];
}
export function stateK(k) { const d = fromKey(k); return state(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
export const lavora = k => stateK(k).work;
