/** Il calendario di un anno, come testo HTML. */
import { ui } from './stato.js';
import { esc } from './dom.js';
import { MN, DN } from '../config/turnazioni.js';
import { key, keyOf, fromKey, addDays, weekStart, weekNumber, liveTodayKey } from '../core/date.js';
import { state, stateK } from '../core/turni.js';
import { switchPolicy, switchPairPolicy } from '../core/regole-switch.js';

/** i giorni da evidenziare mentre si sposta un turno */
function targetDays() {
  if (ui.combo) return new Set(ui.combo.map(c => c[1]));
  if (!ui.scelto) return new Set();
  const inizio = weekStart(fromKey(ui.scelto));
  const giorni = Array.from({ length: 7 }, (_, i) => keyOf(addDays(inizio, i)));
  return new Set(giorni.filter(k => k !== ui.scelto && stateK(k).cls === 'rest'
    && switchPolicy(k).allowed && switchPairPolicy(ui.scelto, k).allowed));
}
/** numero di Week (lo stesso usato per gli switch) all'inizio di ogni riga */
function weekCell(k, todayK) {
  const n = weekNumber(k), ora = n === weekNumber(todayK) && fromKey(k).getFullYear() === fromKey(todayK).getFullYear();
  return `<div class="wn${ora ? ' wn-now' : ''}">${n}</div>`;
}
function cella(st, todayK, obiettivi, d) {
  let classi = `dc ${st.cls}`;
  if (st.spostato) classi += ' spostato';
  if (st.k === todayK) classi += ' today';
  if (fromKey(st.k) < fromKey(todayK)) classi += ' gone';
  if (ui.scelto === st.k) classi += ' picked';
  if (obiettivi.has(st.k)) classi += ' target';
  const doppio = st.cls === 'double' && st.spec?.length > 1;
  const testo = doppio ? `<div class="dn-num">${d}</div><div class="dn-sh2">${esc(st.spec[1].s)}</div>` : d;
  return `<div class="${classi}" data-date="${st.k}" data-azione="giorno">${testo}</div>`;
}
function mese(y, m, todayK, obiettivi) {
  const vuoti = new Date(y, m - 1, 1).getDay(), ultimo = new Date(y, m, 0).getDate();
  let celle = vuoti ? weekCell(key(y, m, 1), todayK) + '<div class="dc empty"></div>'.repeat(vuoti) : '';
  let turni = 0;
  for (let d = 1; d <= ultimo; d++) {
    if (new Date(y, m - 1, d).getDay() === 0) celle += weekCell(key(y, m, d), todayK);
    const st = state(y, m, d);
    if (st.work) turni++;
    celle += cella(st, todayK, obiettivi, d);
  }
  const nomi = ['W', ...DN].map(n => `<div class="dn">${n}</div>`).join('');
  return `<div class="month" id="mn-${y}-${m}" data-year="${y}" data-month="${m}"><div class="m-head">
<div class="m-name" data-azione="mese">${MN[m - 1]} <span class="m-yr">${y}</span></div>
<div class="m-ct">${turni} turni</div></div><div class="dnames">${nomi}</div><div class="dgrid">${celle}</div></div>`;
}
export function yearHTML(y, todayK = liveTodayKey()) {
  const obiettivi = targetDays();
  const mesi = Array.from({ length: 12 }, (_, i) => mese(y, i + 1, todayK, obiettivi)).join('');
  return `<section class="year-block" id="yr-${y}" data-year="${y}"><div class="year-grid">${mesi}</div></section>`;
}
