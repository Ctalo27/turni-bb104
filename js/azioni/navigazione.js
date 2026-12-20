/** Passare fra le sezioni e spostarsi nel calendario. */
import { ui } from '../ui/stato.js';
import { $, desk } from '../ui/dom.js';
import { MIN_YEAR } from '../config/turnazioni.js';
import { liveNow } from '../core/date.js';
import { haptic } from '../ui/avvisi.js';
import { renderLiveStrip, setHdrVars, OG_MIN } from '../ui/vista-oggi.js';
import { markPast } from '../ui/mesi-passati.js';
import { ensureRenderedYear, updateYearControls, updateYearNote } from '../ui/vista-calendario.js';
import { renderAnalysis } from '../ui/vista-riepilogo.js';

/** il primo pixel di calendario non coperto da testata e scheda di oggi */
export function calendarViewportTop() {
  const testata = document.querySelector('.hdr').getBoundingClientRect().height;
  if (!desk.matches) return testata + OG_MIN;
  return testata + $('desktop-live-strip').getBoundingClientRect().height + 10;
}
function mostraAnno(y) {
  ensureRenderedYear(y);
  ui.anno = y;
  updateYearControls();
  updateYearNote();
}
function openAtCurrentMonth() {
  if (ui.saltaApertura) { ui.saltaApertura = false; return; }
  if (ui.mesiPassati === 0) { window.scrollTo(0, 0); return; }   // il mese corrente è il primo in pagina
  const now = liveNow(), y = now.getFullYear();
  mostraAnno(y);
  const el = $(`mn-${y}-${now.getMonth() + 1}`);
  if (!el) return;
  const top = window.scrollY + el.getBoundingClientRect().top - calendarViewportTop() - 8;
  const root = document.documentElement, prima = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, Math.max(0, top));
  requestAnimationFrame(() => { root.style.scrollBehavior = prima; setHdrVars(); });
}
/** apertura sempre sul mese corrente, anche se il browser ripristina tardi lo scorrimento */
export function scheduleOpenAtCurrentMonth() {
  requestAnimationFrame(() => requestAnimationFrame(openAtCurrentMonth));
  for (const attesa of [80, 220]) setTimeout(openAtCurrentMonth, attesa);
}
export function setView(vista) {
  const torno = vista === 'cal' && ui.vista !== 'cal';
  ui.vista = vista;
  document.querySelectorAll('.nbtn').forEach(b => b.classList.toggle('on', b.dataset.v === vista));
  $('v-cal').style.display = vista === 'cal' ? 'block' : 'none';
  $('v-ana').classList.toggle('show', vista === 'ana');
  $('v-info').classList.toggle('show', vista === 'info');
  if (vista === 'ana') renderAnalysis();
  renderLiveStrip();
  if (torno) requestAnimationFrame(openAtCurrentMonth);
}
function lampeggia(giorno) {
  giorno.classList.remove('locate');
  void giorno.offsetWidth;              // riavvia l'animazione
  giorno.classList.add('locate');
  setTimeout(() => giorno.classList.remove('locate'), 2300);
}
/** scorre finché il mese e il giorno di oggi sono davvero visibili */
function raggiungiOggi(y, m, tentativo = 0) {
  const mese = $(`mn-${y}-${m}`), giorno = document.querySelector('.dc.today');
  if (!mese || !giorno) return;
  const testata = calendarViewportTop(), r = mese.getBoundingClientRect();
  if (tentativo === 0) {
    window.scrollTo({ top: Math.max(0, window.scrollY + r.top - testata - 8), behavior: 'smooth' });
    setTimeout(() => raggiungiOggi(y, m, 1), 350);
    return;
  }
  const g = giorno.getBoundingClientRect();
  const coperto = r.top < testata + 4 || g.top < testata + 8 || g.bottom > window.innerHeight - 16;
  if (coperto && tentativo < 24) setTimeout(() => raggiungiOggi(y, m, tentativo + 1), 100);
  else lampeggia(giorno);
}
export function goToday() {
  haptic();
  ui.mesiPassati = 0;                   // richiude i mesi passati
  if (ui.vista !== 'cal') setView('cal');
  const now = liveNow(), y = now.getFullYear();
  mostraAnno(y);
  raggiungiOggi(y, now.getMonth() + 1);
  markPast();
}
export function jumpToYear(anno, m = 1, block = 'start') {
  const y = Math.max(MIN_YEAR, anno);
  if (y <= liveNow().getFullYear()) { ui.mesiPassati = 999; markPast(); }
  mostraAnno(y);
  requestAnimationFrame(() => ($(`mn-${y}-${m}`) || $(`yr-${y}`))?.scrollIntoView({ behavior: 'smooth', block }));
}
