/** Il menu per scegliere la turnazione (BB104, BB102, BB107). */
import { $, esc } from './dom.js';
import { PATTERNS } from '../config/turnazioni.js';
import { M } from '../core/archivio.js';

export function patClose() {
  $('pat-menu').hidden = true;
  $('pat-bg').hidden = true;
  $('pat-btn').setAttribute('aria-expanded', 'false');
}
export function renderPatSelect() {
  const b = $('pat-btn');
  b.innerHTML = `${esc(M.patternId)}<span class="chev" aria-hidden="true">▼</span>`;
  b.setAttribute('aria-label', `Turnazione ${M.patternId}: cambia`);
  const voce = n => {
    const scelta = n === M.patternId;
    return `<button type="button" role="option" aria-selected="${scelta}" data-azione="turnazione" data-p="${esc(n)}">`
      + `<span class="ck">${scelta ? '✓' : ''}</span>${esc(n)}</button>`;
  };
  $('pat-menu').innerHTML = '<div class="pm-t">Turnazione</div>' + Object.keys(PATTERNS).map(voce).join('');
}
function patOpen() {
  const b = $('pat-btn'), menu = $('pat-menu');
  renderPatSelect();
  const r = b.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - 250))}px`;
  menu.style.top = `${r.bottom + 6}px`;
  menu.hidden = false;
  $('pat-bg').hidden = false;
  b.setAttribute('aria-expanded', 'true');
  menu.querySelector('[aria-selected=true]')?.focus();
}
export const patToggle = () => ($('pat-menu').hidden ? patOpen() : patClose());
