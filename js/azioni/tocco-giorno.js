/** Il tocco su un giorno del calendario. */
import { ui } from '../ui/stato.js';
import { stateK } from '../core/turni.js';
import { toast, haptic } from '../ui/avvisi.js';
import { sposta } from './spostamento.js';
import { openSheet } from './scheda-giorno.js';

export function onDay(k) {
  if (ui.combo) { toast('Premi Conferma per spostare tutti i turni, oppure Annulla.'); return; }
  haptic();
  if (ui.scelto) sposta(stateK(k));
  else openSheet(k);
}
