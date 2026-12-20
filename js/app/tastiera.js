/** Esc chiude ciò che è aperto; le frecce cambiano anno. */
import { $, aperta, chiudi } from '../ui/dom.js';
import { ui } from '../ui/stato.js';
import { closeSheet } from '../ui/finestra-giorno.js';
import { closeSwitchMessage, closeCopyConfirmation } from '../ui/messaggio-switch.js';
import { patClose } from '../ui/menu-turnazione.js';
import { jumpToYear } from '../azioni/navigazione.js';
import { cancelPick } from '../azioni/spostamento.js';
import { closeNews } from './novita.js';

/** nell'ordine in cui si chiudono */
const FINESTRE = [
  [() => aperta('m-news'), closeNews],
  [() => !$('pat-menu').hidden, patClose],
  [() => aperta('m-day'), closeSheet],
  [() => aperta('m-switch'), closeSwitchMessage],
  [() => aperta('m-copied'), closeCopyConfirmation],
  [() => aperta('m-month'), () => chiudi('m-month')],
  [() => !!ui.scelto, cancelPick],
];
export function ascoltaTasti() {
  document.addEventListener('keydown', e => {
    if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
    if (e.key === 'Escape') {
      const trovata = FINESTRE.find(([eAperta]) => eAperta());
      if (trovata) { trovata[1](); return; }
    }
    if (ui.vista !== 'cal' || aperta('m-day')) return;
    if (e.key === 'ArrowRight') jumpToYear(ui.anno + 1);
    if (e.key === 'ArrowLeft') jumpToYear(ui.anno - 1);
  });
}
