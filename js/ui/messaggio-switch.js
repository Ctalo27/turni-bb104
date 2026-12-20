/** La finestra con il messaggio da copiare o condividere. */
import { $, apri, chiudi } from './dom.js';
import { toast, haptic } from './avvisi.js';
import { weekNumber } from '../core/date.js';
import { switchMessage } from '../core/messaggio.js';

let settimana = null;
const SELEZIONATO = 'Testo selezionato: tieni premuto e scegli Copia';

export function showSwitchMessage(testo, da) {
  settimana = weekNumber(da);
  const area = $('switch-copy');
  area.value = testo;
  $('switch-share-btn').style.display = navigator.share ? '' : 'none';
  apri('m-switch');
  area.style.height = 'auto';
  area.style.height = `${Math.min(area.scrollHeight + 4, window.innerHeight * 0.45)}px`;
}
export function shareSwitch(sw) {
  haptic();
  showSwitchMessage(switchMessage(sw), sw.from);
}
export function closeSwitchMessage() {
  $('switch-copy').blur();
  chiudi('m-switch');
}
export const closeCopyConfirmation = () => chiudi('m-copied');
function copiato() {
  closeSwitchMessage();
  apri('m-copied');
}
export function copySwitchMessage() {
  const area = $('switch-copy');
  area.focus();
  area.select();
  area.setSelectionRange(0, area.value.length);
  let riuscito = false;
  try { riuscito = document.execCommand('copy'); } catch { /* si prova con la clipboard */ }
  if (riuscito) { copiato(); return; }
  if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(copiato).catch(() => toast(SELEZIONATO));
  else toast(SELEZIONATO);
}
export function nativeShareSwitch() {
  if (!navigator.share) return;
  navigator.share({ title: settimana ? `Switch Week ${settimana}` : 'Switch', text: $('switch-copy').value })
    .catch(err => { if (err?.name !== 'AbortError') toast('Condivisione annullata'); });
}
