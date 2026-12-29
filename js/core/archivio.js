/** Dati salvati nel dispositivo (chiave `bb104v6`, copia di riserva `bb104copia`, lettura della vecchia `bb104v5`).
 *  Il formato non va cambiato. */
import { PATTERNS, matchingPatternId } from '../config/turnazioni.js';

/** dati correnti: si leggono da qui, si sostituiscono solo con `imposta` */
export let M = null;
export function imposta(nuovi) { M = nuovi; }

export function defaults() {
  return { patternId: 'BB104', defTime: { s: '00:30', e: '07:30' }, switches: [], special: {} };
}
const COPIA = 'bb104copia';
export const CAN_STORE = (() => {
  try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return true; } catch { return false; }
})();
/** false solo se il dispositivo rifiuta la scrittura */
export function salva() {
  if (!CAN_STORE) return true;
  const dati = JSON.stringify(M);
  try { localStorage.setItem('bb104v6', dati); } catch { return false; }
  try { localStorage.setItem(COPIA, dati); } catch { /* i dati veri sono salvi: la copia si riprova la prossima volta */ }
  return true;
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
const testo = chiave => { try { return localStorage.getItem(chiave); } catch { return null; } };
/** null se la chiave manca o non si legge */
function leggi(chiave) {
  try {
    const dati = JSON.parse(testo(chiave));
    return dati && typeof dati === 'object' && !Array.isArray(dati) ? normalizza(dati) : null;
  } catch { return null; }
}
/** false se il dispositivo rifiuta la scrittura */
export function carica() {
  /* la copia serve solo se i dati ci sono ma sono rovinati: se mancano sono stati cancellati */
  M = (CAN_STORE && (leggi('bb104v6') || (testo('bb104v6') !== null && leggi(COPIA)) || leggi('bb104v5'))) || defaults();
  return salva();
}
