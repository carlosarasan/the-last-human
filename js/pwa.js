// Registra o modo offline quando o jogo está num site (https).
// No .exe (Electron), no app Android (Capacitor) e abrindo o arquivo direto, não faz nada.
(function () {
  const isApp = /Electron/i.test(navigator.userAgent) || !!window.Capacitor;
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname); // no PC de desenvolvimento não usa
  if (isApp || local || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
})();
