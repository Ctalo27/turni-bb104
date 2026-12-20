/** I mesi passati sono nascosti e si rivelano uno alla volta sopra il mese corrente. */
import { ui } from './stato.js';
import { MN } from '../config/turnazioni.js';
import { liveNow } from '../core/date.js';

const mesi = () => [...document.querySelectorAll('.month')];
function passato(el) {
  const n = liveNow(), anno = +el.dataset.year;
  return anno < n.getFullYear() || (anno === n.getFullYear() && +el.dataset.month < n.getMonth() + 1);
}
function pulsanteMesePrecedente(passati) {
  const primo = mesi().find(e => !e.classList.contains('past') || e.classList.contains('pshow'));
  const precedente = passati[passati.length - ui.mesiPassati - 1];
  if (!primo || !precedente) return;
  const nome = MN[+precedente.dataset.month - 1];
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'prevchip';
  b.dataset.azione = 'mese-precedente';
  b.textContent = `↑ ${nome}`;
  b.setAttribute('aria-label', `Mostra ${nome} ${precedente.dataset.year}`);
  const testata = primo.querySelector('.m-head');
  testata.insertBefore(b, testata.querySelector('.m-ct'));
}
export function markPast() {
  const passati = mesi().filter(passato);
  passati.forEach((el, i) => {
    el.classList.add('past');
    el.classList.toggle('pshow', i >= passati.length - ui.mesiPassati);
  });
  for (const blocco of document.querySelectorAll('.year-block')) {
    const suoi = [...blocco.querySelectorAll('.month')];
    blocco.classList.toggle('allpast', suoi.every(e => e.classList.contains('past')));
    blocco.classList.toggle('anyshow', suoi.some(e => e.classList.contains('pshow')));
  }
  document.querySelectorAll('.prevchip').forEach(e => e.remove());
  if (ui.mesiPassati < passati.length) pulsanteMesePrecedente(passati);
}
let ultimaY = 0;
/** tornando giù fino al mese corrente, i mesi passati si nascondono di nuovo senza spostare la vista */
export function autoHidePast() {
  const scende = window.scrollY > ultimaY;
  ultimaY = window.scrollY;
  if (!ui.mesiPassati || ui.vista !== 'cal' || !scende) return;
  const n = liveNow(), mese = document.getElementById(`mn-${n.getFullYear()}-${n.getMonth() + 1}`);
  if (!mese) return;
  const t = mese.getBoundingClientRect().top, bordo = document.querySelector('.hdr').getBoundingClientRect().bottom;
  if (t > bordo + 12 || t < bordo - 80) return;
  const root = document.documentElement;
  root.style.overflowAnchor = 'none';
  ui.mesiPassati = 0;
  markPast();
  window.scrollTo({ top: window.scrollY + (mese.getBoundingClientRect().top - t), behavior: 'instant' });
  ultimaY = window.scrollY;
  requestAnimationFrame(() => requestAnimationFrame(() => { root.style.overflowAnchor = ''; }));
}
