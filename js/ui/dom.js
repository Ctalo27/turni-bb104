/** Piccoli aiuti per il DOM, usati ovunque nell'interfaccia. */
export const $ = id => document.getElementById(id);
export const desk = window.matchMedia('(min-width:900px)');
const ENTITA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => ENTITA[c]);
export const apri = id => $(id).classList.add('show');
export const chiudi = id => $(id).classList.remove('show');
/** dopo aver chiuso una finestra: il secondo tocco di un doppio tocco non deve premere ciò che stava sotto */
export function ignoraTocchi(ms = 400) {
  const ferma = e => { e.stopPropagation(); e.preventDefault(); };
  document.addEventListener('click', ferma, true);
  setTimeout(() => document.removeEventListener('click', ferma, true), ms);
}
export const aperta = id => $(id).classList.contains('show');
