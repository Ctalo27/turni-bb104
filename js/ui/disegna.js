/** Ridisegna tutto ciò che dipende dai dati. */
import { ui } from './stato.js';
import { render } from './vista-calendario.js';
import { renderPatSelect } from './menu-turnazione.js';
import { renderAnalysis } from './vista-riepilogo.js';

export function renderAll() {
  render();
  renderPatSelect();
  if (ui.vista === 'ana') renderAnalysis();
}
