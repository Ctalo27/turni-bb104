/** Installazione sulla schermata Home e uso offline. */
import { $, apri, chiudi } from '../ui/dom.js';
import { CAN_STORE } from '../core/archivio.js';
import { toast, haptic } from '../ui/avvisi.js';

const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installata = () => navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
let proposta = null;

function registraOffline() {
  const sicura = location.protocol === 'https:' || location.hostname === 'localhost';
  if (!('serviceWorker' in navigator) || !sicura) return;
  let avevaControllo = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(registrazione => {
    // un'app installata resta aperta per giorni: ogni volta che torna in primo piano si cercano aggiornamenti
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') registrazione.update().catch(() => {});
    });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (avevaControllo) toast("✨ App aggiornata all'ultima versione");
    avevaControllo = true;
  });
}
export function setupPWA() {
  registraOffline();
  try { navigator.storage?.persist?.(); } catch { /* facoltativo */ }
  if (installata() || (CAN_STORE && localStorage.getItem('bb104install-dismissed'))) return;
  if (isIOS) {          // iOS non propone l'installazione: istruzioni manuali
    $('ib-tx').innerHTML = "📲 Installa l'app<small>Tocca <b>Condividi</b> (⬆️) poi "
      + '<b>“Aggiungi alla schermata Home”</b></small>';
    apri('install-banner');
    return;
  }
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    proposta = e;
    $('install-btn').style.display = 'block';
    apri('install-banner');
  });
  window.addEventListener('appinstalled', () => {
    chiudi('install-banner');
    proposta = null;
    toast('✅ App installata!');
  });
}
export function installPWA() {
  haptic();
  if (!proposta) return;
  proposta.prompt();
  proposta.userChoice.then(() => { proposta = null; });
}
export function dismissInstall() {
  chiudi('install-banner');
  if (CAN_STORE) try { localStorage.setItem('bb104install-dismissed', '1'); } catch { /* si ripresenterà */ }
}
