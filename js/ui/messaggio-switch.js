/** La finestra con il messaggio da copiare o condividere. */
import { $, apri, chiudi, ignoraTocchi } from './dom.js';
import { toast, haptic } from './avvisi.js';
import { weekNumber } from '../core/date.js';
import { switchMessage } from '../core/messaggio.js';

let settimana = null, allaChiusura = null;
const SELEZIONATO = 'Testo selezionato: tieni premuto e scegli Copia';

/** `nuovo` c'è solo per switch appena segnati: {chiusura, quanti, salvato}. Mostra «Annulla»; chiusura si chiama alla fine */
export function showSwitchMessage(testo, da, nuovo = null) {
  settimana = weekNumber(da);
  allaChiusura = nuovo?.chiusura;
  const stato = !nuovo ? 'Il testo è visibile per intero. Copialo e incollalo nella chat.'
    : nuovo.salvato ? '✓ Segnato sul calendario. Copia il messaggio e incollalo nella chat.'
      : '⚠️ Non salvato: memoria del telefono piena. Chiudendo l’app lo switch si perde.';
  $('switch-sub').textContent = stato;
  $('switch-undo-btn').hidden = !nuovo;
  $('switch-undo-btn').textContent = nuovo?.quanti > 1 ? `↶ Annulla i ${nuovo.quanti} switch` : '↶ Annulla lo switch';
  const area = $('switch-copy');
  area.value = testo;
  $('switch-share-btn').style.display = navigator.share ? '' : 'none';
  apri('m-switch');
  area.style.height = 'auto';
  area.style.height = `${Math.min(area.scrollHeight + 4, window.innerHeight * 0.45)}px`;
}
export function shareSwitch(sw, nuovo) {
  haptic();
  showSwitchMessage(switchMessage(sw), sw.from, nuovo);
}
export function closeSwitchMessage() {
  $('switch-copy').blur();
  chiudi('m-switch');
  ignoraTocchi();
  allaChiusura?.();
}
export function closeCopyConfirmation() {
  chiudi('m-copied');
  ignoraTocchi();
  allaChiusura?.();
}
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
