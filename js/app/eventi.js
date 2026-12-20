/** I tocchi: nel markup c'è solo `data-azione`, qui si dice che cosa fa. */
import { $, chiudi } from '../ui/dom.js';
import { ui } from '../ui/stato.js';
import { markPast } from '../ui/mesi-passati.js';
import { toggleTheme } from '../ui/tema.js';
import { closeSheet } from '../ui/finestra-giorno.js';
import * as messaggio from '../ui/messaggio-switch.js';
import { patToggle, patClose } from '../ui/menu-turnazione.js';
import { openMonth } from '../ui/vista-mese.js';
import { csScegli } from '../ui/vista-consigli.js';
import { liveTodayKey } from '../core/date.js';
import { doUndo, switchPattern } from '../azioni/modifiche.js';
import { setView, goToday } from '../azioni/navigazione.js';
import { cancelPick, provaCombo, confermaCombo } from '../azioni/spostamento.js';
import { openSheet } from '../azioni/scheda-giorno.js';
import { onDay } from '../azioni/tocco-giorno.js';
import { installPWA, dismissInstall } from './pwa.js';
import { closeNews } from './novita.js';

function mesePrecedente() {
  ui.mesiPassati++;
  markPast();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function meseIntero(el) {
  const { year, month } = el.closest('.month').dataset;
  openMonth(+year, +month);
}
const AZIONI = {
  giorno: el => onDay(el.dataset.date),
  mese: meseIntero,
  'mese-precedente': mesePrecedente,
  'modifica-oggi': () => openSheet(liveTodayKey()),
  vista: el => setView(el.dataset.v),
  oggi: goToday,
  tema: toggleTheme,
  turnazioni: patToggle,
  'chiudi-turnazioni': patClose,
  turnazione: el => { patClose(); switchPattern(el.dataset.p); },
  annulla: doUndo,
  'annulla-spostamento': cancelPick,
  'conferma-switch': confermaCombo,
  vedi: el => provaCombo(el.dataset.mosse),
  scegli: csScegli,
  installa: installPWA,
  'chiudi-installa': dismissInstall,
  'chiudi-giorno': closeSheet,
  'chiudi-messaggio': messaggio.closeSwitchMessage,
  copia: messaggio.copySwitchMessage,
  condividi: messaggio.nativeShareSwitch,
  'chiudi-copiato': messaggio.closeCopyConfirmation,
  'chiudi-novita': closeNews,
};
export function ascoltaTocchi() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-azione]');
    if (el) AZIONI[el.dataset.azione]?.(el);
  });
  /* toccando lo sfondo scuro, non il riquadro, la finestra si chiude */
  for (const id of ['m-day', 'm-month']) {
    $(id).addEventListener('click', e => { if (e.target === e.currentTarget) chiudi(id); });
  }
}
