/** Consigli per gli switch: quale spostamento allunga di più un riposo.
 *  Le regole non sono riscritte qui: si usano le stesse che accettano lo spostamento fatto a mano. */
import { fromKey, keyOf, addDays, weekStart, sameWeek, liveTodayKey } from './date.js';
import { M } from './archivio.js';
import { stateK, lavora } from './turni.js';
import { switchPolicy, switchPairPolicy, dopoScambi } from './regole-switch.js';
import { riposoIntorno, festeTra, oggi } from './riposi.js';

/** per guardare tutto l'anno si ignora solo il limite delle Week: festivi e giorni passati valgono sempre */
const regoleSenzaLimite = k => (fromKey(k) > fromKey(liveTodayKey()) ? switchPolicy(k, k) : switchPolicy(k));
const occupati = () => new Set(M.switches.flatMap(s => [s.from, s.to]));
const settimana = giorno => Array.from({ length: 7 }, (_, n) => keyOf(addDays(weekStart(giorno), n)));

/** un riposo di un solo giorno in mezzo ai turni non conviene: lo scambio che lo crea si scarta */
function creaRiposoSingolo(centro, dopo) {
  const solo = (k, f) => !f(k) && f(keyOf(addDays(fromKey(k), -1))) && f(keyOf(addDays(fromKey(k), 1)));
  for (let n = -14; n <= 21; n++) {
    const k = keyOf(addDays(centro, n));
    if (solo(k, dopo) && !solo(k, lavora)) return true;
  }
  return false;
}
/** niente scambi alla pari: true se un altro giorno di riposo finisce in un riposo più corto */
function accorciaAltri(inizio, from, to, dopo) {
  for (let n = -14; n <= 14; n++) {
    const k = keyOf(addDays(inizio, n));
    if (k === to || k === from || lavora(k) || fromKey(k) < oggi()) continue;
    if (riposoIntorno(k, dopo).len < riposoIntorno(k, lavora).len) return true;
  }
  return false;
}
function filaTurni(k, dopo) {
  let fila = 1;
  for (const passo of [-1, 1]) for (let n = 1; n < 8 && dopo(keyOf(addDays(fromKey(k), n * passo))); n++) fila++;
  return fila;
}
function valuta(from, to) {
  const dopo = dopoScambi([[from, to]]), nuovo = riposoIntorno(from, dopo), inizio = weekStart(fromKey(from));
  /* il guadagno è rispetto al riposo più lungo che quei giorni avevano già */
  let prima = 0;
  for (let d = nuovo.a; d <= nuovo.b; d = addDays(d, 1)) {
    const k = keyOf(d);
    if (!lavora(k)) prima = Math.max(prima, riposoIntorno(k, lavora).len);
  }
  const peggiora = accorciaAltri(inizio, from, to, dopo), feste = festeTra(nuovo.a, nuovo.b);
  /* eccezione: un ponte di almeno 5 giorni con un festivo può accorciare un altro riposo */
  if ((peggiora && !(feste.length && nuovo.len >= 5)) || creaRiposoSingolo(inizio, dopo)) return null;
  const guadagno = nuovo.len - prima;
  if (nuovo.len < 4 || guadagno < 1) return null;
  return { from, to, nuovo, prima, fila: filaTurni(to, dopo), feste, peggiora, guadagno };
}
const meglio = (c, best) => !best || c.nuovo.len > best.nuovo.len || (c.nuovo.len === best.nuovo.len && c.guadagno > best.guadagno);
const spostabile = (k, usati) => !usati.has(k) && !M.special[k] && stateK(k).cls === 'work' && regoleSenzaLimite(k).allowed;
const arrivo = (k, usati) => !usati.has(k) && stateK(k).cls === 'rest' && regoleSenzaLimite(k).allowed;

/** il migliore switch singolo di ogni settimana nei prossimi 12 mesi */
export function calcolaConsigli() {
  const usati = occupati(), perSettimana = new Map();
  for (let i = 0; i <= 365; i++) {
    const giorno = addDays(oggi(), i), from = keyOf(giorno);
    if (!spostabile(from, usati)) continue;
    for (const to of settimana(giorno)) {
      if (to === from || !arrivo(to, usati) || !sameWeek(from, to) || !switchPairPolicy(from, to).allowed) continue;
      const c = valuta(from, to), chiave = keyOf(weekStart(giorno));
      if (c && meglio(c, perSettimana.get(chiave))) perSettimana.set(chiave, c);
    }
  }
  return [...perSettimana.values()].sort((x, y) => fromKey(x.from) - fromKey(y.from));
}

/* Combinazioni: per ogni periodo di 6 giorni si prova a spostare fuori TUTTI i turni che ci cadono.
   L'ordine conta: ogni passaggio deve essere accettato con i precedenti già fatti. */
const GIORNI_COMBO = 6;
function ordineValido(coppie, prima) {
  if (!coppie.length) return [];
  for (let i = 0; i < coppie.length; i++) {
    const [from, to] = coppie[i];
    if (!switchPairPolicy(from, to, prima).allowed) continue;
    const resto = ordineValido(coppie.filter((_, j) => j !== i), dopoScambi([coppie[i]], prima));
    if (resto) return [coppie[i], ...resto];
  }
  return null;
}
/** prima assegnazione di arrivi distinti che sia eseguibile e non crei riposi di un giorno */
function cercaPassi(scelte, inizio, via = []) {
  if (via.length === scelte.length) {
    const ordine = ordineValido(via.slice(), lavora);
    return ordine && !creaRiposoSingolo(inizio, dopoScambi(ordine)) ? ordine : null;
  }
  for (const coppia of scelte[via.length]) {
    if (via.some(c => c[1] === coppia[1])) continue;
    const trovato = cercaPassi(scelte, inizio, [...via, coppia]);
    if (trovato) return trovato;
  }
  return null;
}
function periodo(a, usati) {
  const giorni = Array.from({ length: GIORNI_COMBO }, (_, n) => keyOf(addDays(a, n))), dentro = new Set(giorni);
  const turni = giorni.filter(lavora);
  if (!turni.length || turni.some(k => !spostabile(k, usati))) return null;
  const scelte = turni.map(f => settimana(fromKey(f)).filter(t => !dentro.has(t) && arrivo(t, usati)).map(t => [f, t]));
  const passi = cercaPassi(scelte, a);
  if (!passi) return null;
  const dopo = dopoScambi(passi);
  let fila = 0, c = 0;
  for (let n = -10; n < 16; n++) { c = dopo(keyOf(addDays(a, n))) ? c + 1 : 0; fila = Math.max(fila, c); }
  return { a, passi, fila };
}
export function calcolaCombinazioni() {
  const usati = occupati(), trovate = [];
  for (let i = 0; i <= 365; i++) {
    const trovata = periodo(addDays(oggi(), i), usati);
    if (trovata) trovate.push(trovata);
  }
  /* bastano due switch per arrivare a 6 giorni: quelle che ne chiedono di più non hanno senso */
  const brevi = trovate.filter(t => t.passi.length <= 2).sort((x, y) => x.passi.length - y.passi.length || x.a - y.a);
  const scelte = brevi.filter((t, i) => !brevi.slice(0, i).some(v => Math.abs(v.a - t.a) < 7 * 864e5));
  return scelte.sort((x, y) => x.a - y.a);
}
/** che cosa si ottiene con gli spostamenti dati: serve a disegnare la scheda del consiglio */
export function csDati(mosse) {
  const dopo = dopoScambi(mosse), r = riposoIntorno(mosse[0][0], dopo);
  const dentro = k => fromKey(k) >= r.a && fromKey(k) <= r.b;
  let accorcia = false, fila = 0, c = 0;
  for (let n = -12; n <= 18; n++) {
    const k = keyOf(addDays(r.a, n));
    c = dopo(k) ? c + 1 : 0;
    fila = Math.max(fila, c);
    if (!dentro(k) && !lavora(k) && !dopo(k) && riposoIntorno(k, dopo).len < riposoIntorno(k, lavora).len) accorcia = true;
  }
  const subito = mosse.every(([from, to]) => switchPolicy(from).allowed && switchPolicy(to).allowed);
  return { mosse, r, feste: festeTra(r.a, r.b), accorcia, fila, subito };
}
