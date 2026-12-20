/** Ogni modifica ai dati passa da qui: copia per annullare, ridisegno, salvataggio. */
import { $ } from '../ui/dom.js';
import { M, imposta, salva } from '../core/archivio.js';
import { invalidate } from '../core/turni.js';
import { PATTERNS } from '../config/turnazioni.js';
import { toast } from '../ui/avvisi.js';
import { renderAll } from '../ui/disegna.js';
import { renderPatSelect } from '../ui/menu-turnazione.js';
import { closeSheet } from '../ui/finestra-giorno.js';

const passi = [];
let timer;
const nascondiAnnulla = () => $('undo').classList.remove('show');
function mostraAnnulla() {
  $('undo').classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(nascondiAnnulla, 6000);
}
export function snapshot() {
  passi.push(JSON.stringify(M));
  if (passi.length > 15) passi.shift();
  mostraAnnulla();
}
const torna = () => { imposta(JSON.parse(passi.pop())); invalidate(); };

/** dopo aver cambiato i dati: se il disegno fallisce si torna indietro e non si salva */
export function commit(msg) {
  invalidate();
  try {
    renderAll();
  } catch {
    if (passi.length) {
      torna();
      try { renderAll(); } catch { /* resta l'avviso */ }
    }
    toast('⚠️ Operazione annullata: dati incoerenti');
    return;
  }
  if (!salva()) toast('⚠️ Impossibile salvare (memoria piena?)');
  else if (msg) toast(msg);
}
export function doUndo() {
  if (!passi.length) return;
  torna();
  renderAll();
  toast(salva() ? '↶ Annullato' : '⚠️ Impossibile salvare (memoria piena?)');
  if (!passi.length) nascondiAnnulla();
}
/** chiude il pannello del giorno e conferma la modifica */
export function done(msg) {
  closeSheet();
  commit(msg);
}
/** ogni turnazione tiene i propri spostamenti e orari */
export function switchPattern(nome) {
  if (!PATTERNS[nome] || nome === M.patternId) { renderPatSelect(); return; }
  snapshot();
  M.perPattern ||= {};
  M.perPattern[M.patternId] = { switches: M.switches, special: M.special };
  const suoi = M.perPattern[nome] || { switches: [], special: {} };
  delete M.perPattern[nome];
  Object.assign(M, { patternId: nome, switches: suoi.switches, special: suoi.special });
  commit(`Pattern ${nome}`);
}
