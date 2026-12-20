/** La sezione Riepilogo: ore lavorate, riposi lunghi, consigli. */
import { $, esc } from './dom.js';
import { MN, MS, DF } from '../config/turnazioni.js';
import { liveNow } from '../core/date.js';
import { state, durH } from '../core/turni.js';
import { riposiLunghi } from '../core/riposi.js';
import { renderConsigli } from './vista-consigli.js';

function conta(y, m) {
  const ultimo = new Date(y, m, 0).getDate();
  let turni = 0, ore = 0;
  for (let d = 1; d <= ultimo; d++) {
    const st = state(y, m, d);
    if (st.work) { turni++; ore += durH(st.k); }
  }
  return { turni, ore };
}
function renderOre() {
  const now = liveNow(), m = now.getMonth() + 1, y = now.getFullYear(), mese = conta(y, m);
  const anno = Array.from({ length: 12 }, (_, i) => conta(y, i + 1))
    .reduce((tot, x) => ({ turni: tot.turni + x.turni, ore: tot.ore + x.ore }));
  const riquadro = (valore, testo) => `<div class="ore-c"><b>${valore}</b><span>${testo}</span></div>`;
  $('mese-label').textContent = MN[m - 1];
  $('ore-row').innerHTML = riquadro(mese.turni, `turni ${MS[m - 1]}`)
    + riquadro(`${mese.ore.toFixed(0)}h`, `ore ${MS[m - 1]}`)
    + riquadro(anno.turni, `turni ${y}`) + riquadro(`${anno.ore.toFixed(0)}h`, `ore ${y}`);
}
const data = d => `${DF[d.getDay()]} ${d.getDate()} ${MS[d.getMonth()].toLowerCase()}`;
function riga(b) {
  const feste = b.feste.map(x => `<span class="cs-chip festa">${esc(x)}</span>`).join('');
  return `<div class="rp-riposo"><div class="rp-n"><b>${b.len}</b><span>giorni</span></div>
<div class="rp-testo"><b>${data(b.s)} – ${data(b.e)}</b><span>${b.quando}</span></div>
<div class="rp-tag">${feste}</div></div>`;
}
function renderRiposi() {
  const riposi = riposiLunghi(), box = $('restblocks');
  if (!riposi.length) { box.innerHTML = '<div class="cs-nota">Nessun riposo di almeno 4 giorni in vista.</div>'; return; }
  const altri = riposi.length > 4
    ? `<details class="rp-altri"><summary>Altri ${Math.min(riposi.length, 7) - 4}</summary>`
      + `${riposi.slice(4, 7).map(riga).join('')}</details>`
    : '';
  box.innerHTML = riposi.slice(0, 4).map(riga).join('') + altri;
}
export function renderAnalysis() {
  renderOre();
  renderRiposi();
  renderConsigli();
}
