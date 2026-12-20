/** Le azioni disponibili per un giorno. */
import { $, esc, apri } from '../ui/dom.js';
import { fmt, weekNumber } from '../core/date.js';
import { M } from '../core/archivio.js';
import { stateK, tStr, durH } from '../core/turni.js';
import { shareSwitch } from '../ui/messaggio-switch.js';
import { closeSheet } from '../ui/finestra-giorno.js';
import { snapshot, done } from './modifiche.js';
import { startPick } from './spostamento.js';
import { specialEditor } from './editor-orario.js';

function voce([icona, testo, nota, azione, classe = '']) {
  const b = document.createElement('button');
  b.className = `s-act ${classe}`;
  b.innerHTML = `<span class="ic">${icona}</span><span>${esc(testo)}${nota ? `<small>${esc(nota)}</small>` : ''}</span>`;
  b.onclick = azione;
  $('sd-acts').appendChild(b);
}
const modifica = (msg, cambia) => () => { snapshot(); cambia(); done(msg); };
const editor = (k, nuovo) => () => specialEditor($('sd-acts'), k, nuovo);

function vociSpostato(k, sw) {
  const voci = [
    ['📤', 'Condividi richiesta switch', `Week ${weekNumber(sw.from)}`,
      () => { closeSheet(); shareSwitch(sw); }, 'primary'],
    ['↩️', 'Annulla spostamento', `${fmt(sw.from)} ↔ ${fmt(sw.to)}`, modifica('Spostamento annullato', () => {
      M.switches = M.switches.filter(s => s !== sw);
      delete M.special[sw.to];
    })],
  ];
  if (sw.to !== k) return voci;                       // l'orario si cambia solo sul giorno di destinazione
  if (!M.special[k]) return [...voci, ['⏰', 'Orario diverso', tStr(k), editor(k)]];
  return [...voci, ['↩️', 'Rimuovi orario speciale', null, modifica('Orario standard', () => delete M.special[k])]];
}
function vociTurno(k, st) {
  const voci = [], speciale = M.special[k];
  if (!speciale && st.cls === 'work') {
    voci.push(['🔄', 'Sposta questo turno', 'scegli dove spostarlo nella stessa settimana', () => startPick(k), 'primary']);
  }
  if (!speciale) {
    return [...voci, ['⏰', 'Orario diverso oggi', 'il manager ti ha comunicato un orario diverso', editor(k)]];
  }
  voci.push(['⏰', 'Modifica orario', tStr(k), editor(k), 'primary']);
  const [testo, msg] = st.bw
    ? ["Torna all'orario standard", 'Orario standard']
    : ['Rimuovi questo turno extra', 'Turno rimosso'];
  return [...voci, ['↩️', testo, null, modifica(msg, () => delete M.special[k])]];
}
function voci(k, st) {
  const sw = M.switches.find(s => s.from === k || s.to === k);
  if (sw) return vociSpostato(k, sw);
  if (st.work) return vociTurno(k, st);
  return [['➕', 'Lavoro qui', 'turno extra in questo giorno di riposo', editor(k, true)]];
}
export function openSheet(k) {
  const st = stateK(k);
  let sotto = st.lbl;
  if (st.work) sotto += ` · ${tStr(k)} (${durH(k).toFixed(1)}h)`;
  if (st.hol && !sotto.startsWith(st.hol)) sotto = `${st.hol} · ${sotto}`;
  $('sd-title').textContent = fmt(k);
  $('sd-sub').textContent = `${sotto} · Week ${weekNumber(k)}`;
  $('sd-acts').innerHTML = '';
  voci(k, st).forEach(voce);
  apri('m-day');
}
