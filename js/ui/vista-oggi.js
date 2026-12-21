/** La scheda di oggi: in testata sul telefono, sopra i calendari su PC. */
import { $, desk, esc } from './dom.js';
import { ui } from './stato.js';
import { DF, MS } from '../config/turnazioni.js';
import { liveNow, liveTodayKey, fmt, fromKey, weekNumber } from '../core/date.js';
import { stateK, shiftsOf, durH } from '../core/turni.js';
import { findOngoing, getNextShiftStart, fmtCountdown, fmtCountdownDate, remainingShiftsMonth } from '../core/orari.js';

/** altezza della scheda quando è tutta rimpicciolita */
export const OG_MIN = 56;
let misure = null;

const settimana = k => `Week ${weekNumber(k)}`;
/** «Domenica 27 dicembre»: giorno e mese per esteso, piu' chiari della forma abbreviata */
const dataEstesa = k => {
  const t = fromKey(k).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const orario = s => `${esc(s.s)}–${esc(s.e)}`;

function contenuto(now, tk, prossimo) {
  const st = stateK(tk), corrente = findOngoing();
  const rimasti = remainingShiftsMonth(), resto = rimasti > 0 ? `${rimasti} turni rimasti nel mese` : '';
  const data = `${DF[now.getDay()]} ${now.getDate()} ${MS[now.getMonth()]}`;
  if (corrente) {
    const manca = fmtCountdown(corrente.end - now);
    return { lavoro: true, titolo: 'In turno', ora: `fino alle ${esc(corrente.shift.e)}`,
      conto: manca ? `finisce ${manca}` : '', info: [settimana(tk), data, resto] };
  }
  const conto = prossimo ? fmtCountdownDate(prossimo.start) || '' : '';
  if (st.work && prossimo?.k === tk) {
    return { lavoro: true, titolo: 'Oggi lavori', ora: shiftsOf(tk).map(orario).join(' + '), conto,
      info: [settimana(tk), data, `${+durH(tk).toFixed(1)} ore`, resto] };
  }
  if (!prossimo) return { lavoro: false, titolo: 'Oggi', ora: 'Nessun turno in vista', conto, info: [data] };
  let oggi = st.hol ? esc(st.hol) : 'oggi riposo';
  if (st.work) oggi = '';
  return { lavoro: false, titolo: 'Prossimo turno', ora: orario(prossimo.shift), conto,
    info: [prossimo.k === tk ? 'Oggi' : dataEstesa(prossimo.k), oggi] };
}
function ogHTML() {
  const now = liveNow(), tk = liveTodayKey(), prossimo = getNextShiftStart(), c = contenuto(now, tk, prossimo);
  /* notte in arrivo: non lavori adesso, ma il prossimo turno parte entro 12 ore e prima delle 7 */
  const notte = !c.lavoro && !!prossimo && prossimo.start - now < 12 * 3600000 && prossimo.start.getHours() < 7;
  let tipo = notte ? 'og-night' : 'og-rest';
  if (c.lavoro) tipo = 'og-work';
  const modifica = stateK(tk).work
    ? '<button type="button" class="og-edit" data-azione="modifica-oggi" aria-label="Modifica il turno di oggi">✏️</button>'
    : '';
  return `<div class="og ${tipo}"><img class="og-ic" src="${c.lavoro ? 'turno-lavoro.png' : 'turno-riposo.png'}" alt="">
<div class="og-main"><div class="og-lbl">${c.titolo}</div><div class="og-time">${c.ora}</div>
<div class="og-info">${c.info.filter(Boolean).join(' · ')}</div></div>
<div class="og-side">${c.conto ? `<span class="og-cd">${esc(c.conto)}</span>` : ''}${modifica}</div></div>`;
}

/* Telefono: la scheda si rimpicciolisce seguendo lo scorrimento. Niente impaginazione durante il gesto: la scheda
   visibile sta sopra la pagina, un segnaposto invisibile tiene il posto; cambiano solo ritaglio e trasformazioni. */
function misura() {
  const card = document.querySelector('#og-mini .og');
  if (!card?.offsetHeight) return null;
  const q = c => card.querySelector(c);
  const move = (el, scale) => el && { el, dy: OG_MIN / 2 - (el.offsetTop + el.offsetHeight / 2), scale };
  return {
    card,
    h: card.offsetHeight,
    moves: [move(q('.og-ic'), 0.68), move(q('.og-time'), 0.8), move(q('.og-cd'), 0.92)].filter(Boolean),
    fades: ['.og-lbl', '.og-info', '.og-edit'].map(q).filter(Boolean),
  };
}
/** la sfumatura dove il calendario sparisce sotto la scheda */
function sfumatura(box) {
  let cap = $('og-cap');
  if (!cap) { cap = document.createElement('div'); cap.id = 'og-cap'; box.after(cap); }
  return cap;
}
export function setHdrVars() {
  const box = $('og-mini'), mostra = !desk.matches && ui.vista === 'cal', cap = sfumatura(box);
  box.style.display = mostra ? '' : 'none';
  cap.style.display = mostra ? 'block' : 'none';
  if (!mostra) return;
  misure ||= misura();
  if (!misure) return;
  const corsa = Math.max(1, misure.h - OG_MIN), s = Math.max(0, Math.min(corsa, window.scrollY)), p = s / corsa;
  box.style.clipPath = `inset(0 0 ${s}px 0)`;   // con la scheda si accorcia anche il fondo che la circonda
  cap.style.transform = `translateY(${misure.h + 7 - s}px)`;
  cap.style.opacity = Math.min(1, s / 24);
  misure.card.style.clipPath = `inset(0 0 ${s}px 0 round 18px)`;
  for (const m of misure.moves) m.el.style.transform = `translateY(${m.dy * p}px) scale(${1 - (1 - m.scale) * p})`;
  for (const el of misure.fades) {
    el.style.opacity = Math.max(0, 1 - p * 2);
    el.style.pointerEvents = p > 0.4 ? 'none' : '';
  }
}
/** dopo un ridimensionamento le misure vanno riprese */
export function rimisura() {
  misure = null;
  setHdrVars();
}
export function renderLiveStrip() {
  const html = ogHTML(), pc = $('desktop-live-strip');
  pc.hidden = ui.vista !== 'cal';
  pc.innerHTML = html;
  $('tbar-in').innerHTML = html;
  $('og-mini').innerHTML = html;
  rimisura();
}
