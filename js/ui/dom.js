/** Piccoli aiuti per il DOM, usati ovunque nell'interfaccia. */
export const $ = id => document.getElementById(id);
export const desk = window.matchMedia('(min-width:900px)');
const ENTITA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => ENTITA[c]);
export const apri = id => $(id).classList.add('show');
export const chiudi = id => $(id).classList.remove('show');
export const aperta = id => $(id).classList.contains('show');
