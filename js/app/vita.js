/** Mentre l'app resta aperta: passare del tempo, scorrimento, rotazione, ritorno in primo piano. */
import { desk } from '../ui/dom.js';
import { liveTodayKey } from '../core/date.js';
import { invalidate } from '../core/turni.js';
import { renderLiveStrip, setHdrVars, rimisura } from '../ui/vista-oggi.js';
import { autoHidePast } from '../ui/mesi-passati.js';
import { render, updateVisibleYear, extendCalendar } from '../ui/vista-calendario.js';

let ultimoGiorno = null, inAttesa = null;
/** a mezzanotte cambia tutto il calendario, altrimenti solo la scheda di oggi */
function aggiorna() {
  const oggi = liveTodayKey();
  if (oggi === ultimoGiorno) { renderLiveStrip(); return; }
  ultimoGiorno = oggi;
  invalidate();
  render();
}
function scorrimento() {
  if (inAttesa) return;
  inAttesa = requestAnimationFrame(() => {
    inAttesa = null;
    autoHidePast();
    updateVisibleYear();
    extendCalendar();
  });
}
/** un'app installata resta viva per giorni */
function risveglio() {
  invalidate();
  aggiorna();
}
export function avviaVita() {
  ultimoGiorno = liveTodayKey();
  setInterval(aggiorna, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') risveglio(); });
  window.addEventListener('pageshow', e => { if (e.persisted) risveglio(); });
  window.addEventListener('scroll', scorrimento, { passive: true });
  window.addEventListener('scroll', setHdrVars, { passive: true });
  window.addEventListener('resize', rimisura);
  desk.addEventListener('change', renderLiveStrip);
}
