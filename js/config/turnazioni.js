/** Turnazioni pubblicate e nomi di mesi e giorni. Settimane Domenica→Sabato: 1 = lavoro, 0 = riposo. */
export const MN = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre',
  'Ottobre', 'Novembre', 'Dicembre'];
export const MS = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
export const DN = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];
export const DF = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];

const BB104 = [[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[1,1,1,0,0,0,1],[1,1,1,0,0,0,1],[1,1,1,0,0,0,1],[1,1,1,0,0,0,1],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[1,0,0,0,1,1,1],[1,0,0,0,1,1,1],[1,0,0,0,1,1,1],[1,0,0,0,1,1,1],[0,1,1,1,1,0,0]];
const BB102 = [[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[1,0,0,0,1,1,1],[1,0,0,0,1,1,1],[1,0,0,0,1,1,1],[1,0,0,0,1,1,1],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[1,1,1,0,0,0,1],[1,1,1,0,0,0,1],[1,1,1,0,0,0,1],[1,1,1,0,0,0,1],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[0,0,1,1,1,1,0],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[1,1,0,0,0,1,1],[0,1,1,1,1,0,0]];

// BB107: stesso ciclo di 32 settimane del BB104, ma la sua settimana 1 parte domenica 2026-12-27
// (52 settimane dopo l'anchor comune). Dati grezzi in pattern-dati.md; conferma sul cartellino reale (2026-12-21).
const BB107 = BB104.map((_, i) => BB104[(i + 12) % 32]);

export const PATTERNS = { BB104, BB102, BB107 };
export const PATTERN_ANCHOR = '2025-12-28';
export const MIN_YEAR = 2026;
export function patternFor(id) { return PATTERNS[id] || BB104; }
export function matchingPatternId(pattern) {
  if (!Array.isArray(pattern)) return null;
  const encoded = JSON.stringify(pattern);
  return Object.keys(PATTERNS).find(id => JSON.stringify(PATTERNS[id]) === encoded) || null;
}
