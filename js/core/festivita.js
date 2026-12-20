/** Festività nazionali e patronale. La Pasqua si calcola anno per anno. */
function easterMonday(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31), giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mese - 1, giorno + 1);
}
const FISSE = {
  '1-1': 'Capodanno', '1-6': 'Epifania', '4-25': '25 Aprile', '5-1': '1° Maggio', '6-2': '2 Giugno', '8-15': 'Ferragosto',
  '10-4': 'San Francesco d’Assisi', '11-1': 'Ognissanti', '11-9': 'Festa patronale', '12-8': 'Immacolata',
  '12-25': 'Natale', '12-26': 'Santo Stefano',
};
const anni = new Map();
function festeDi(y) {
  if (!anni.has(y)) {
    const lunedi = easterMonday(y), domenica = new Date(y, lunedi.getMonth(), lunedi.getDate() - 1);
    const feste = new Map(Object.entries(FISSE).map(([giorno, nome]) => [`${y}-${giorno}`, nome]));
    feste.set(`${y}-${domenica.getMonth() + 1}-${domenica.getDate()}`, 'Pasqua');
    feste.set(`${y}-${lunedi.getMonth() + 1}-${lunedi.getDate()}`, 'Pasquetta');
    anni.set(y, feste);
  }
  return anni.get(y);
}
export function natHolName(k) { return festeDi(+k.split('-')[0]).get(k) || null; }
export const isHol = k => !!natHolName(k);
