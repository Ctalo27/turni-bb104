/** Avvisi a scomparsa e vibrazione. */
import { $ } from './dom.js';

let timer;
export function toast(testo) {
  const t = $('toast');
  t.textContent = testo;
  t.classList.add('show');
  clearTimeout(timer);
  const durata = /⚠️|errore|non valido|impossibile|negato/i.test(testo) ? 6000 : 4000;
  timer = setTimeout(() => t.classList.remove('show'), durata);
}
export function haptic(ms = 8) {
  try { navigator.vibrate?.(ms); } catch { /* non disponibile */ }
}
