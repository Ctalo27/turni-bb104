/** Il pannello di un giorno: chiusura, anche trascinandolo verso il basso. */
import { chiudi } from './dom.js';

export const closeSheet = () => chiudi('m-day');

export function attivaTrascinamento() {
  const pannello = document.querySelector('#m-day .sheet');
  let inizio = null, corsa = 0;
  pannello.addEventListener('touchstart', e => {
    if (pannello.scrollTop > 0 || e.target.closest('button,input,textarea')) return;
    inizio = e.touches[0].clientY;
    corsa = 0;
  }, { passive: true });
  pannello.addEventListener('touchmove', e => {
    if (inizio === null) return;
    corsa = Math.max(0, e.touches[0].clientY - inizio);
    if (corsa > 0) { pannello.style.transform = `translateY(${corsa}px)`; e.preventDefault(); }
  }, { passive: false });
  pannello.addEventListener('touchend', () => {
    const chiudere = corsa > 70;
    pannello.style.transform = '';
    inizio = null;
    corsa = 0;
    if (chiudere) closeSheet();
  }, { passive: true });
}
