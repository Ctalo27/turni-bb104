/** Dati salvati nel dispositivo (chiave `bb104v6`, lettura della vecchia `bb104v5`). Il formato non va cambiato. */
import { PATTERNS, matchingPatternId } from '../config/turnazioni.js';

/** dati correnti: si leggono da qui, si sostituiscono solo con `imposta` */
export let M = null;
export function imposta(nuovi) { M = nuovi; }

export function defaults() {
  return { patternId: 'BB104', defTime: { s: '00:30', e: '07:30' }, switches: [], special: {} };
}
export const CAN_STORE = (() => {
  try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return true; } catch { return false; }
})();
/** false solo se il dispositivo rifiuta la scrittura */
export function salva() {
  if (!CAN_STORE) return true;
  try { localStorage.setItem('bb104v6', JSON.stringify(M)); return true; } catch { return false; }
}
function normalizza(source) {
  const preset = source.patternId && PATTERNS[source.patternId] ? source.patternId : matchingPatternId(source.pattern);
  const oggetto = v => (v && typeof v === 'object' ? v : {});
  return {
    ...defaults(),
    patternId: preset || 'BB104',
    switches: Array.isArray(source.switches) ? source.switches : [],
    special: { ...oggetto(source.special) },
    perPattern: oggetto(source.perPattern),
  };
}
/** false se il dispositivo rifiuta la scrittura */
export function carica() {
  if (CAN_STORE) {
    try {
      const testo = localStorage.getItem('bb104v6') || localStorage.getItem('bb104v5');
      if (testo) { M = normalizza(JSON.parse(testo)); return salva(); }
    } catch { /* dati illeggibili: si riparte dai valori di base */ }
  }
  M = defaults();
  return salva();
}
