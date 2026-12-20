/** Avvio. L'ordine conta e non ci sono attese: la proposta di installazione arriva subito. */
import { carica, CAN_STORE } from '../core/archivio.js';
import { invalidate } from '../core/turni.js';
import { toast } from '../ui/avvisi.js';
import { applyThemePreference } from '../ui/tema.js';
import { attivaTrascinamento } from '../ui/finestra-giorno.js';
import { render, quandoSiSceglieUnAnno } from '../ui/vista-calendario.js';
import { renderPatSelect } from '../ui/menu-turnazione.js';
import { jumpToYear, scheduleOpenAtCurrentMonth } from '../azioni/navigazione.js';
import { ascoltaTocchi } from './eventi.js';
import { ascoltaTasti } from './tastiera.js';
import { avviaVita } from './vita.js';
import { setupPWA } from './pwa.js';
import { mostraNovita } from './novita.js';

if (!carica()) setTimeout(() => toast('⚠️ Impossibile salvare (memoria piena?)'), 1500);
if (!CAN_STORE) {
  setTimeout(() => toast('⚠️ Il browser non permette di salvare: le modifiche si perdono alla chiusura.'), 1500);
}
applyThemePreference();
invalidate();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
quandoSiSceglieUnAnno(jumpToYear);
ascoltaTocchi();
ascoltaTasti();
attivaTrascinamento();
render();
renderPatSelect();
avviaVita();
setupPWA();
scheduleOpenAtCurrentMonth();
window.addEventListener('pageshow', scheduleOpenAtCurrentMonth);
mostraNovita();
