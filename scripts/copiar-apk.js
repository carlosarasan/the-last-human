// Copia o APK gerado para dist/ com um nome fácil.
//   node scripts/copiar-apk.js          -> versão de teste (debug)
//   node scripts/copiar-apk.js venda    -> versão de venda (release, assinada)
const fs = require('fs');
const path = require('path');
const venda = process.argv[2] === 'venda';
const versao = require('../package.json').version;
const de = venda
  ? path.join(__dirname, '..', 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk')
  : path.join(__dirname, '..', 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
const nome = venda ? `THE-LAST-HUMAN-${versao}-android.apk` : 'THE-LAST-HUMAN.apk';
const pasta = path.join(__dirname, '..', 'dist', venda ? 'itch' : '');
fs.mkdirSync(pasta, { recursive: true });
fs.copyFileSync(de, path.join(pasta, nome));
console.log('APK pronto em ' + path.relative(path.join(__dirname, '..'), path.join(pasta, nome)));
