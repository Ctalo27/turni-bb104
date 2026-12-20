/** Il riquadro «Novità», una volta sola, e il promemoria di apertura. */
import { apri, chiudi } from '../ui/dom.js';
import { CAN_STORE } from '../core/archivio.js';
import { toast } from '../ui/avvisi.js';

/** cambiare questo valore per mostrare nuove novità */
const NOVITA = '29.2';
const promemoria = () => setTimeout(() => toast('👆 Per gestire un turno, tocca un giorno nel Calendario.'), 900);

export function closeNews() {
  chiudi('m-news');
  if (CAN_STORE) try { localStorage.setItem('turni-novita', NOVITA); } catch { /* si ripresenterà */ }
  promemoria();
}
export function mostraNovita() {
  if (CAN_STORE && localStorage.getItem('turni-novita') === NOVITA) promemoria();
  else apri('m-news');
}
