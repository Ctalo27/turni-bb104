/** Disegna il calendario e lo allunga mentre si scorre. */
import { ui } from './stato.js';
import { $ } from './dom.js';
import { MIN_YEAR } from '../config/turnazioni.js';
import { liveNow, liveTodayKey } from '../core/date.js';
import { invalidate } from '../core/turni.js';
import { haptic } from './avvisi.js';
import { yearHTML } from './html-calendario.js';
import { renderLiveStrip } from './vista-oggi.js';
import { markPast } from './mesi-passati.js';

/** il collegamento al cambio d'anno lo dà l'avvio: le viste non importano le azioni */
let vaiAllAnno = () => {};
export function quandoSiSceglieUnAnno(funzione) { vaiAllAnno = funzione; }

export function updateYearControls() {
  const box = $('ypills');
  box.innerHTML = '';
  const pulsante = (testo, etichetta, fn, attivo = false, spento = false) => {
    const b = document.createElement('button');
    b.className = attivo ? 'yp on' : 'yp';
    b.textContent = testo;
    b.setAttribute('aria-label', etichetta);
    b.onclick = fn;
    b.disabled = spento;
    box.appendChild(b);
  };
  pulsante('‹', 'Vai all anno precedente', () => { haptic(); vaiAllAnno(ui.anno - 1); }, false, ui.anno <= MIN_YEAR);
  pulsante(ui.anno, `Vai a gennaio ${ui.anno}`, () => vaiAllAnno(ui.anno), true);
  pulsante('›', 'Vai all anno successivo', () => { haptic(); vaiAllAnno(ui.anno + 1); });
}
export function updateYearNote() {
  const futuro = ui.anno > liveNow().getFullYear();
  $('note27').textContent = futuro ? `⚠️ ${ui.anno}: proiezione — schema confermato entro novembre ${ui.anno - 1}.` : '';
}
/** le due scritte dello switch consigliato sul calendario */
function decoraCombo() {
  if (!ui.combo) return;
  document.body.classList.add('cs-on');
  ui.combo.forEach(([from, to], i) => {
    const n = ui.combo.length > 1 ? ` ${i + 1}` : '';
    const via = document.querySelector(`.dc[data-date="${from}"]`);
    const nuovo = document.querySelector(`.dc[data-date="${to}"]`);
    if (via) { via.classList.add('cs-via'); via.dataset.tag = `via${n}`; }
    if (nuovo) nuovo.dataset.tag = `nuovo${n}`;
  });
}
/** il primo mese visibile, per ritrovarlo dopo aver ridisegnato */
function ancora(cal) {
  if (!cal.children.length) return null;
  const bordo = document.querySelector('.hdr').getBoundingClientRect().bottom;
  const visibile = [...cal.querySelectorAll('.month')].find(el => el.getBoundingClientRect().bottom > bordo + 4);
  return visibile ? { id: visibile.id, top: visibile.getBoundingClientRect().top } : null;
}
export function render() {
  invalidate();
  if (!ui.scelto) document.body.classList.remove('cs-on');
  const cal = $('cal'), dove = ancora(cal), todayK = liveTodayKey();
  let html = '';
  for (let y = ui.primoAnno; y <= ui.ultimoAnno; y++) html += yearHTML(y, todayK);
  cal.innerHTML = html;
  if (dove) {
    requestAnimationFrame(() => {
      const el = $(dove.id);
      if (el) window.scrollBy(0, el.getBoundingClientRect().top - dove.top);
    });
  }
  updateYearControls();
  renderLiveStrip();
  updateYearNote();
  markPast();
  decoraCombo();
}
function intorno(y) {
  ui.primoAnno = Math.max(MIN_YEAR, y - 1);
  ui.ultimoAnno = Math.max(y + 1, ui.primoAnno + 2);
  render();
}
const aggiungi = (dove, anno) => $('cal').insertAdjacentHTML(dove, yearHTML(anno));

export function ensureRenderedYear(anno) {
  const y = Math.max(MIN_YEAR, anno);
  if (!$('cal').children.length || y < ui.primoAnno - 4 || y > ui.ultimoAnno + 4) { intorno(y); return; }
  while (y < ui.primoAnno && ui.primoAnno > MIN_YEAR) aggiungi('afterbegin', --ui.primoAnno);
  while (y > ui.ultimoAnno) aggiungi('beforeend', ++ui.ultimoAnno);
  markPast();
}
let inAllungamento = false;
export function extendCalendar() {
  if (inAllungamento || ui.vista !== 'cal') return;
  inAllungamento = true;
  requestAnimationFrame(() => {
    const altezza = () => document.documentElement.scrollHeight;
    if (window.innerHeight + window.scrollY >= altezza() - 1200) aggiungi('beforeend', ++ui.ultimoAnno);
    if (window.scrollY < 500 && ui.primoAnno > MIN_YEAR) {
      const prima = altezza();
      aggiungi('afterbegin', --ui.primoAnno);
      markPast();
      window.scrollBy(0, altezza() - prima);
    }
    inAllungamento = false;
  });
}
export function updateVisibleYear() {
  if (ui.vista !== 'cal') return;
  const bordo = document.querySelector('.hdr').getBoundingClientRect().bottom;
  let scelto = null, minima = Infinity;
  for (const el of document.querySelectorAll('.month')) {
    const r = el.getBoundingClientRect(), distanza = Math.abs(r.top - bordo);
    if (r.bottom > bordo && distanza < minima) { scelto = el; minima = distanza; }
  }
  if (!scelto || +scelto.dataset.year === ui.anno) return;
  ui.anno = +scelto.dataset.year;
  updateYearControls();
  updateYearNote();
}
