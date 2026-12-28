// Copia os arquivos do jogo para a pasta www/, que vira o app Android (Capacitor).
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const destino = path.join(raiz, 'www');
const itens = ['index.html', 'manifest.webmanifest', 'css', 'js', 'assets'];
const ignorar = [path.join('assets', 'personagens', 'modelos')];

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino, { recursive: true });

function copiar(rel) {
  if (ignorar.some((i) => rel.startsWith(i))) return;
  const de = path.join(raiz, rel), para = path.join(destino, rel);
  if (fs.statSync(de).isDirectory()) {
    fs.mkdirSync(para, { recursive: true });
    for (const f of fs.readdirSync(de)) copiar(path.join(rel, f));
  } else fs.copyFileSync(de, para);
}
itens.forEach(copiar);
console.log('Jogo copiado para www/');
