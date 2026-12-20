/** Blocchi di giorni liberi. */
import { fromKey, keyOf, addDays, liveNow } from './date.js';
import { stateK, lavora } from './turni.js';

export function riposoIntorno(k, lavorato) {
  let a = fromKey(k), b = fromKey(k);
  for (let i = 0; i < 31 && !lavorato(keyOf(addDays(a, -1))); i++) a = addDays(a, -1);
  for (let i = 0; i < 31 && !lavorato(keyOf(addDays(b, 1))); i++) b = addDays(b, 1);
  return { a, b, len: Math.round((b - a) / 864e5) + 1 };
}
export function festeTra(a, b) {
  const feste = [];
  for (let d = a; d <= b; d = addDays(d, 1)) {
    const nome = stateK(keyOf(d)).hol;
    if (nome && !feste.includes(nome)) feste.push(nome);
  }
  return feste;
}
export function oggi() {
  const now = liveNow();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}
/** riposi di almeno 4 giorni nei prossimi 300, compreso quello in corso */
export function riposiLunghi() {
  const inizio = oggi(), libero = d => !lavora(keyOf(d)), blocchi = [];
  let cur = inizio, run = 0, s = null;
  for (let i = 0; i < 31 && libero(cur) && libero(addDays(cur, -1)); i++) cur = addDays(cur, -1);
  for (let i = 0; i < 300; i++) {
    if (libero(cur)) {
      if (!run) s = cur;
      run++;
    } else {
      if (run >= 4) blocchi.push({ s, len: run });
      run = 0;
    }
    cur = addDays(cur, 1);
  }
  return blocchi.map(({ s: da, len }) => {
    const e = addDays(da, len - 1), tra = Math.round((da - inizio) / 864e5), resta = Math.round((e - inizio) / 864e5) + 1;
    let quando = `tra ${tra} giorni`;
    if (tra === 1) quando = 'da domani';
    if (tra <= 0) quando = `in corso · ancora ${resta} ${resta === 1 ? 'giorno' : 'giorni'}`;
    return { s: da, len, e, tra, quando, feste: festeTra(da, e) };
  });
}
