/** Stato dell'interfaccia: che cosa si sta guardando. I dati salvati stanno in core/archivio. */
import { liveNow } from '../core/date.js';
import { MIN_YEAR } from '../config/turnazioni.js';

const anno = Math.max(MIN_YEAR, liveNow().getFullYear());
export const ui = {
  vista: 'cal',
  anno,
  primoAnno: Math.max(MIN_YEAR, anno - 1),
  ultimoAnno: Math.max(anno + 1, Math.max(MIN_YEAR, anno - 1) + 2),
  mesiPassati: 0,          // quanti mesi passati sono stati rivelati
  scelto: null,            // turno che si sta spostando
  combo: null,             // anteprima di uno switch consigliato: [[da, a], …]
  saltaApertura: false,    // l'anteprima scorre da sé: non tornare al mese corrente
};
