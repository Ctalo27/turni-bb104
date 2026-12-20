/** L'elenco giorno per giorno di un mese. */
import { $, esc, apri } from './dom.js';
import { MN, DF } from '../config/turnazioni.js';
import { state, tStr } from '../core/turni.js';
import { haptic } from './avvisi.js';

const COLORI = {
  work: 'var(--blue)', wh: 'var(--blue)', hol: 'var(--hol)', extra: 'var(--extra)', special: 'var(--blue)',
  double: 'var(--blue)', swout: 'var(--swout)', swin: 'var(--blue)', rest: 'var(--faint)',
};
export function openMonth(y, m) {
  haptic();
  $('mf-title').textContent = `${MN[m - 1]} ${y}`;
  const ultimo = new Date(y, m, 0).getDate();
  let righe = '';
  for (let d = 1; d <= ultimo; d++) {
    const st = state(y, m, d), turno = st.work ? ` · ${esc(tStr(st.k))}` : '';
    righe += `<div class="mf-day"><div class="mf-num">${d}</div><div class="mf-dname">${DF[st.dt.getDay()]}</div>`
      + `<div class="mf-dot" style="background:${COLORI[st.cls] || 'var(--faint)'}"></div>`
      + `<div class="mf-lbl">${esc(st.lbl)}${turno}</div></div>`;
  }
  $('mf-body').innerHTML = righe;
  apri('m-month');
}
