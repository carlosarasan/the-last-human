// Copia a versão do package.json para o jogo e para o app Android.
// A versão só precisa ser mudada em UM lugar: "version" no package.json.
//
//   js/game.js                -> VERSAO_JOGO (aparece na tela inicial)
//   android/app/build.gradle  -> versionName e versionCode
//
// O versionCode (número que o Android exige que sempre suba) é calculado
// a partir da versão: 1.0.0 -> 10000, 1.0.1 -> 10001, 1.2.0 -> 10200, 2.0.0 -> 20000.
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const versao = require('../package.json').version;
const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(versao);
if (!m) {
  console.error(`Versão inválida no package.json: "${versao}". Use o formato 1.2.3`);
  process.exit(1);
}
const [maior, menor, corr] = m.slice(1).map(Number);
if (menor > 99 || corr > 99) {
  console.error('Use no máximo 99 no segundo e no terceiro número da versão (ex.: 1.99.99).');
  process.exit(1);
}
const codigo = maior * 10000 + menor * 100 + corr;

function trocar(arquivo, regra, novo, nome) {
  const p = path.join(raiz, arquivo);
  const antes = fs.readFileSync(p, 'utf8');
  if (!regra.test(antes)) { console.error(`Não achei ${nome} em ${arquivo}`); process.exit(1); }
  const depois = antes.replace(regra, novo);
  if (depois !== antes) fs.writeFileSync(p, depois);
}

trocar('js/game.js', /const VERSAO_JOGO = '[^']*';/, `const VERSAO_JOGO = '${versao}';`, 'VERSAO_JOGO');
trocar('android/app/build.gradle', /versionCode \d+/, `versionCode ${codigo}`, 'versionCode');
trocar('android/app/build.gradle', /versionName "[^"]*"/, `versionName "${versao}"`, 'versionName');

console.log(`Versão ${versao} aplicada (Android versionCode ${codigo}).`);
