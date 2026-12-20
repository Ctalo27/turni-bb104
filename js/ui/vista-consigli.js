/** Le schede dei consigli per gli switch. */
import { $, esc } from './dom.js';
import { MN, MS, DN, DF } from '../config/turnazioni.js';
import { fromKey, keyOf, addDays, weekStart, weekNumber, isoWeekMonday } from '../core/date.js';
import { stateK } from '../core/turni.js';
import { SWITCH_MAX_FUTURE_WEEKS, switchMaxWeekKey } from '../core/regole-switch.js';
import { calcolaConsigli, calcolaCombinazioni, csDati } from '../core/consigli.js';

const breve = x => `${x.getDate()} ${MS[x.getMonth()].toLowerCase()}`;
const giornoLungo = k => { const d = fromKey(k); return `${DF[d.getDay()]} ${breve(d)}`; };
const intervallo = (a, b) => (a.getMonth() === b.getMonth()
  ? `${a.getDate()}–${breve(b)}`
  : `${breve(a)} – ${breve(b)}`);

/** le righe «via → nuovo», uguali nella scheda e nella conferma */
export function righeSwitch(mosse) {
  const num = i => (mosse.length > 1 ? `${i + 1} · ` : '');
  const riga = ([from, to], i) => `<li><span><small class="cf-via">${num(i)}via</small><b>${giornoLungo(from)}</b></span>`
    + `<i>→</i><span><small class="cf-nuovo">nuovo</small><b>${giornoLungo(to)}</b></span></li>`;
  return `<ol class="cf-righe">${mosse.map(riga).join('')}</ol>`;
}
/** il mese (o i due mesi) del riposo, scritto come nel calendario */
function titoloMesi({ a, b }) {
  if (a.getMonth() === b.getMonth()) return `${MN[a.getMonth()]} <small>${a.getFullYear()}</small>`;
  return `${MN[a.getMonth()]} – ${MN[b.getMonth()]} <small>${b.getFullYear()}</small>`;
}
function casella(d, g, conMese) {
  const k = keyOf(g), num = i => (d.mosse.length > 1 ? ` ${i + 1}` : '');
  const via = d.mosse.findIndex(m => m[0] === k), nuovo = d.mosse.findIndex(m => m[1] === k);
  let classi = `dc ${stateK(k).cls}`, tag = '';
  if (via >= 0) { classi += ' cs-via'; tag = `via${num(via)}`; }
  else if (nuovo >= 0) { classi = 'dc cs-nuovo'; tag = `nuovo${num(nuovo)}`; }
  else if (g >= d.r.a && g <= d.r.b) classi += ' cs-libero';
  const mese = !tag && conMese ? `<small>${MS[g.getMonth()].toLowerCase()}</small>` : '';
  const attributo = tag ? ` data-tag="${tag}"` : '';
  return `<div class="${classi}${mese ? ' cs-conmese' : ''}"${attributo}>${g.getDate()}${mese}</div>`;
}
/** mini calendario: stesse caselle e stesse scritte del calendario vero */
function miniCalendario(d) {
  const tutte = [d.r.a, d.r.b, ...d.mosse.flat().map(fromKey)];
  const da = weekStart(new Date(Math.min(...tutte))), a = addDays(weekStart(new Date(Math.max(...tutte))), 6);
  const n = Math.round((a - da) / 864e5) + 1, dueMesi = da.getMonth() !== a.getMonth();
  let celle = '';
  for (let i = 0; i < n; i++) {
    const g = addDays(da, i);
    if (i % 7 === 0) celle += `<div class="wn">${weekNumber(keyOf(g))}</div>`;
    celle += casella(d, g, dueMesi && (i === 0 || g.getDate() === 1));
  }
  const nomi = ['W', ...DN].map(x => `<div class="dn">${x}</div>`).join('');
  return `<div class="cs-mini" aria-hidden="true"><div class="dnames">${nomi}</div><div class="dgrid">${celle}</div></div>`;
}
function richiedibileDal(mosse) {
  const date = mosse.map(([from]) => addDays(isoWeekMonday(from), -SWITCH_MAX_FUTURE_WEEKS * 7 - 1));
  return breve(new Date(Math.max(...date)));
}
function blocco(d) {
  const feste = d.feste.length ? `<span class="cs-festa">${esc(d.feste.join(' e '))}</span>` : '';
  const costo = d.accorcia ? '<span class="cs-costo">un altro riposo si accorcia</span>' : '';
  const mosse = d.mosse.map(m => m.join('>')).join(',');
  const azione = d.subito
    ? `<button type="button" class="cs-vai" data-azione="vedi" data-mosse="${mosse}">Vedi sul calendario</button>`
    : `<div class="cs-quando">Puoi chiederlo dal <b>${richiedibileDal(d.mosse)}</b></div>`;
  return `<div class="cs-intesta"><div class="cs-mese">${titoloMesi(d.r)}</div>
<span class="cs-liberi">${d.r.len} giorni liberi</span></div>
<div class="cs-note">${intervallo(d.r.a, d.r.b)} · max ${d.fila} turni di fila${feste}${costo}</div>
<div class="cs-corpo">${miniCalendario(d)}${righeSwitch(d.mosse)}${azione}</div>`;
}
function carta({ base, piu }) {
  const scelta = (d, n) => `<button type="button" data-n="${n}" aria-pressed="${n === 0}" data-azione="scegli">`
    + `<b>${d.mosse.length} switch</b><span>${d.r.len} giorni liberi</span></button>`;
  const pannello = (d, n) => `<div class="cs-pannello" data-n="${n}"${n ? ' hidden' : ''}>${blocco(d)}</div>`;
  const scelte = piu ? `<div class="cs-scelte">${scelta(base, 0)}${scelta(piu, 1)}</div>` : '';
  return `<article class="cs-carta">${scelte}${pannello(base, 0)}${piu ? pannello(piu, 1) : ''}</article>`;
}
export function csScegli(pulsante) {
  const scheda = pulsante.closest('.cs-carta'), n = pulsante.dataset.n;
  scheda.querySelectorAll('.cs-scelte button').forEach(x => x.setAttribute('aria-pressed', x === pulsante));
  scheda.querySelectorAll('.cs-pannello').forEach(x => { x.hidden = x.dataset.n !== n; });
}
/** la combinazione che contiene lo switch singolo sta nella stessa scheda, come seconda scelta */
function schede() {
  const singoli = calcolaConsigli().map(c => csDati([[c.from, c.to]]));
  const combo = calcolaCombinazioni().map(c => csDati(c.passi)), usate = new Set();
  const unite = singoli.map(s => {
    const chiave = s.mosse[0].join('>');
    const piu = combo.find(c => !usate.has(c) && c.mosse.some(m => m.join('>') === chiave));
    if (piu) usate.add(piu);
    return { base: s, piu };
  });
  const sole = combo.filter(c => !usate.has(c)).map(c => ({ base: c }));
  return unite.concat(sole).sort((x, y) => x.base.r.a - y.base.r.a);
}
function gruppo(titolo, lista, chiuso) {
  if (!lista.length) return '';
  const testa = `${titolo}<span>${lista.length}</span>`, carte = lista.map(carta).join('');
  if (!chiuso) return `<h4 class="cs-gruppo">${testa}</h4>${carte}`;
  return `<details class="cs-dopo-gruppo"><summary class="cs-gruppo">${testa}</summary>${carte}</details>`;
}
const regole = () => '<details class="cs-regole"><summary>Come sono scelti</summary>Stessa settimana Dom–Sab, niente '
  + 'giorni passati, festivi o vicini a un festivo, mai 6 giorni di lavoro di fila. Niente scambi alla pari o che '
  + 'accorciano un altro riposo (salvo per un ponte o per arrivare a 6 giorni), niente riposi di un giorno solo. '
  + `Guardati i prossimi 12 mesi; oggi puoi chiedere fino alla Week ${weekNumber(switchMaxWeekKey())}.</details>`;

export function renderConsigli() {
  const el = $('consigli'), tutte = schede();
  const ora = tutte.filter(s => s.base.subito), poi = tutte.filter(s => !s.base.subito);
  const elenco = tutte.length
    ? gruppo('Puoi chiederli ora', ora) + gruppo('Più avanti', poi, ora.length > 0)
    : '<div class="cs-nota">Nessuno scambio che valga la pena nei prossimi 12 mesi.</div>';
  el.closest('.pcard').classList.add('cs-piatta');
  el.innerHTML = elenco + regole();
}
