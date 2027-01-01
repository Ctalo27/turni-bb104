/** Spostare un turno: a mano (scegli e tocca) o confermando uno switch consigliato. */
import { ui } from '../ui/stato.js';
import { $, apri, chiudi } from '../ui/dom.js';
import { MS, DF } from '../config/turnazioni.js';
import { fromKey, keyOf, fmt, sameWeek, weekNumber } from '../core/date.js';
import { M } from '../core/archivio.js';
import { stateK, lavora } from '../core/turni.js';
import { switchPolicy, switchPairPolicy, switchMaxWeekKey, dopoScambi } from '../core/regole-switch.js';
import { riposoIntorno } from '../core/riposi.js';
import { switchMessage } from '../core/messaggio.js';
import { toast, haptic } from '../ui/avvisi.js';
import { render, ensureRenderedYear } from '../ui/vista-calendario.js';
import { righeSwitch } from '../ui/vista-consigli.js';
import { closeSheet } from '../ui/finestra-giorno.js';
import { showSwitchMessage, shareSwitch, closeSwitchMessage } from '../ui/messaggio-switch.js';
import { snapshot, commit, doUndo, mostraAnnulla } from './modifiche.js';
import { setView } from './navigazione.js';

export function startPick(k) {
  const regola = switchPolicy(k);
  closeSheet();
  if (!regola.allowed) { toast(regola.reason); return; }
  ui.scelto = k;
  $('guide-tx').innerHTML = `Sposta turno <b>${fmt(k)}</b> → scegli un riposo nella stessa settimana `
    + `(entro Week ${weekNumber(switchMaxWeekKey())}; esclusi festivi, pre/post festivi e sequenze di 6 giorni)`;
  apri('guide');
  render();
}
function chiudiCombo() {
  $('guide').classList.remove('cs-foglio');
  ui.combo = null;
  document.body.classList.remove('cs-on');
  chiudi('guide');
}
export function cancelPick() {
  if (ui.combo) chiudiCombo();
  else {
    ui.scelto = null;
    chiudi('guide');
  }
  render();
}
/** perché il giorno toccato non va bene, oppure null */
function rifiuto(da, st) {
  if (st.work) return 'Tocca un giorno di riposo (bianco)';
  if (st.hol) return 'Non puoi lavorare in una festività';
  if (st.cls !== 'rest') return 'Questo giorno è già modificato';
  if (!sameWeek(da, st.k)) return '⚠️ Deve essere nella stessa settimana (Dom→Sab)';
  const no = [switchPolicy(da), switchPolicy(st.k), switchPairPolicy(da, st.k)].find(x => !x.allowed);
  return no ? no.reason : null;
}
/** secondo tocco: la destinazione del turno scelto */
export function sposta(st) {
  if (ui.scelto === st.k) { cancelPick(); return; }
  const motivo = rifiuto(ui.scelto, st);
  if (motivo) { toast(motivo); return; }
  snapshot();
  const sw = { from: ui.scelto, to: st.k };
  M.switches.push(sw);
  ui.scelto = null;
  chiudi('guide');
  const salvato = commit(); // niente avviso: coprirebbe il messaggio, che dice già com'è andata
  if (salvato !== null) shareSwitch(sw, { chiusura: mostraAnnulla, quanti: 1, salvato });
}
/** dalla finestra del messaggio: l'ultima modifica è per forza lo switch appena segnato */
export function annullaSwitch() {
  closeSwitchMessage();
  doUndo('↶ Switch annullato');
}
const giornoBreve = k => {
  const x = fromKey(k);
  return `${DF[x.getDay()]} ${x.getDate()} ${MS[x.getMonth()].toLowerCase()}`;
};
function riquadroConferma(mosse) {
  const r = riposoIntorno(mosse[0][0], dopoScambi(mosse));
  const titolo = mosse.length > 1 ? `Conferma ${mosse.length} switch` : 'Conferma lo switch';
  return `<div class="cf-titolo">${titolo}</div>
<div class="cf-esito">Ottieni <b>${r.len} giorni liberi</b> di fila, ${giornoBreve(keyOf(r.a))} – ${giornoBreve(keyOf(r.b))}</div>
${righeSwitch(mosse)}
<div class="cf-tasti"><button type="button" class="cf-no" data-azione="annulla-spostamento">Annulla</button>
<button type="button" class="cf-ok" data-azione="conferma-switch">Conferma</button></div>`;
}
/** anteprima sul calendario: tutti i giorni insieme, una sola conferma */
export function provaCombo(testo) {
  const mosse = testo.split(',').map(x => x.split('>'));
  ui.saltaApertura = ui.vista !== 'cal';
  if (ui.vista !== 'cal') { setView('cal'); window.scrollTo({ top: 0, behavior: 'instant' }); }
  ui.scelto = null;
  ensureRenderedYear(fromKey(mosse[0][0]).getFullYear());
  ui.combo = mosse;
  $('guide-tx').innerHTML = riquadroConferma(mosse);
  $('guide').classList.add('cs-foglio');
  apri('guide');
  render();
  setTimeout(() => {
    const el = document.querySelector(`.dc[data-date="${mosse[0][0]}"]`);
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top - window.innerHeight * 0.62;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, 120);
}
/** si ricontrolla tutto al momento della conferma: o passano tutti, o nessuno */
export function confermaCombo() {
  if (!ui.combo) return;
  const nuovi = [];
  let dopo = lavora, motivo = '';
  for (const [from, to] of ui.combo) {
    const no = [switchPolicy(from), switchPolicy(to), switchPairPolicy(from, to, dopo)].find(x => !x.allowed);
    if (no || stateK(from).cls !== 'work' || stateK(to).cls !== 'rest') {
      motivo = no ? no.reason : '⚠️ Uno di questi giorni è già stato modificato.';
      break;
    }
    dopo = dopoScambi([[from, to]], dopo);
    nuovi.push({ from, to });
  }
  if (motivo) { chiudiCombo(); render(); toast(motivo); return; }
  snapshot();
  M.switches.push(...nuovi);
  chiudiCombo();
  const salvato = commit(); // niente avviso: coprirebbe il messaggio da copiare
  if (salvato === null) return;
  haptic();
  showSwitchMessage(nuovi.map(switchMessage).join('\n\n'), nuovi[0].from,
    { chiusura: mostraAnnulla, quanti: nuovi.length, salvato });
}
