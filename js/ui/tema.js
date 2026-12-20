/** Tema chiaro e scuro. Ogni apertura parte chiara: la scelta vale per la sessione. */
import { $ } from './dom.js';
import { CAN_STORE } from '../core/archivio.js';
import { haptic } from './avvisi.js';

function applyTheme(nome) {
  document.documentElement.dataset.theme = nome;
  $('theme-btn').textContent = nome === 'dark' ? '☀️' : '🌙';
  $('meta-theme').content = nome === 'dark' ? '#0a1120' : '#eaeef4';
}
export function applyThemePreference() {
  applyTheme('light');
  if (!CAN_STORE) return;
  try { localStorage.removeItem('bb104theme'); localStorage.removeItem('bb104themeuntil'); } catch { /* vecchie */ }
}
export function toggleTheme() {
  haptic();
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
}
