/** Testo della richiesta di switch da incollare in chat. */
import { MN } from '../config/turnazioni.js';
import { fromKey, weekNumber } from './date.js';

const giorno = k => { const d = fromKey(k); return `${d.getDate()} ${MN[d.getMonth()].toLowerCase()}`; };
export function switchMessage(sw) {
  return `Dovrei fare uno switch in Week ${weekNumber(sw.from)}, dovrei riposare il giorno ${giorno(sw.from)} `
    + `(giorno in cui lavoro) e lavorare il giorno ${giorno(sw.to)} (giorno in cui riposo).`;
}
