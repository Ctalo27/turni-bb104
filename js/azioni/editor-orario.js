/** L'editor dell'orario di un giorno (uno o due ingressi). */
import { M } from '../core/archivio.js';
import { toast } from '../ui/avvisi.js';
import { snapshot, done } from './modifiche.js';

function crea(tag, classe, testo) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (testo) el.textContent = testo;
  return el;
}
function campo(etichetta, turno, lato) {
  const box = crea('div', 'pat-f');
  box.appendChild(crea('label', '', etichetta));
  const input = crea('input');
  input.type = 'time';
  input.value = turno[lato];
  box.appendChild(input);
  return box;
}
/** riporta i campi nei turni; un campo vuoto lascia il valore di prima */
function leggi(box, turni) {
  box.querySelectorAll('.shift-row').forEach((riga, i) => {
    const [entrata, uscita] = riga.querySelectorAll('input');
    if (entrata.value) turni[i].s = entrata.value;
    if (uscita.value) turni[i].e = uscita.value;
  });
}
function salvaOrario(k, turni) {
  if (!turni.every(t => t.s && t.e)) { toast('Inserisci tutti gli orari'); return; }
  if (turni.some(t => t.s === t.e)) { toast('⚠️ Entrata e uscita non possono essere uguali'); return; }
  snapshot();
  M.special[k] = turni.map(t => ({ ...t }));
  done(`✏️ Orario ${turni.length > 1 ? 'doppio ' : ''}salvato`);
}
function disegna(box, k, turni) {
  box.innerHTML = '';
  const ridisegna = () => disegna(box, k, turni);
  turni.forEach((turno, i) => {
    const riga = crea('div', 'shift-row');
    riga.append(campo(`Turno ${i + 1} · entrata`, turno, 's'), campo('uscita', turno, 'e'));
    if (turni.length > 1) {
      const togli = crea('button', 'rm-btn', '🗑');
      togli.onclick = () => { leggi(box, turni); turni.splice(i, 1); ridisegna(); };
      riga.appendChild(togli);
    }
    box.appendChild(riga);
  });
  const aggiungi = crea('button', 'add-shift-btn', '＋ Aggiungi 2° ingresso (doppio turno)');
  aggiungi.onclick = () => { leggi(box, turni); turni.push({ s: '22:00', e: '06:00' }); ridisegna(); };
  const salva = crea('button', 'mbtn', '💾 Salva');
  salva.onclick = () => { leggi(box, turni); salvaOrario(k, turni); };
  box.append(aggiungi, salva);
}
export function specialEditor(contenitore, k, nuovo = false) {
  const iniziali = !nuovo && M.special[k]?.length ? M.special[k] : [M.defTime];
  const box = crea('div');
  contenitore.innerHTML = '';
  disegna(box, k, iniziali.map(t => ({ ...t })));
  contenitore.appendChild(box);
}
