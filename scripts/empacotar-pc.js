// Junta a pasta do jogo para Windows num .zip para enviar ao itch.io.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const versao = require('../package.json').version;
const pasta = path.join(raiz, 'dist', 'win-unpacked');
const saida = path.join(raiz, 'dist', 'itch', `THE-LAST-HUMAN-${versao}-windows.zip`);
if (!fs.existsSync(pasta)) { console.error('Rode antes: electron-builder --win dir'); process.exit(1); }
fs.mkdirSync(path.dirname(saida), { recursive: true });
fs.rmSync(saida, { force: true });
// o tar do Windows 10/11 cria .zip com a opção -a
execFileSync('tar', ['-a', '-c', '-f', saida, '-C', pasta, '.'], { stdio: 'inherit' });
console.log('Pacote para PC pronto em ' + path.relative(raiz, saida) + ' (' + (fs.statSync(saida).size / 1048576).toFixed(0) + ' MB)');
