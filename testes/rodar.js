// Roda os testes automáticos no jogo.
//   npm test                         -> testa a versão de desenvolvimento
//   node testes/rodar.js "dist/x.exe" -> testa um .exe já gerado
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const porta = 9555;
const alvo = process.argv[2];
const suite = fs.readFileSync(path.join(__dirname, 'suite.js'), 'utf8');

const proc = alvo
  ? spawn(alvo, ['--remote-debugging-port=' + porta], { cwd: raiz })
  : spawn(require('electron'), ['.', '--remote-debugging-port=' + porta], { cwd: raiz });

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function pagina() {
  // se sobrou um jogo de teste aberto nesta porta, não usa ele
  try { await fetch(`http://127.0.0.1:${porta}/json/version`); throw new Error('Já existe um jogo de teste aberto. Feche-o e rode de novo.'); } catch (e) { if (/Já existe/.test(e.message)) throw e; }
  for (let i = 0; i < 90; i++) {
    try {
      const lista = await (await fetch(`http://127.0.0.1:${porta}/json`)).json();
      const pg = lista.find((t) => t.type === 'page');
      if (pg) return pg;
    } catch (e) { }
    await espera(1000);
  }
  throw new Error('O jogo não abriu.');
}

(async () => {
  let codigo = 1;
  try {
    const pg = await pagina();
    await espera(2500);
    const ws = new WebSocket(pg.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    const res = await new Promise((resolve, reject) => {
      ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id === 1) resolve(d.result); };
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: suite, awaitPromise: true, returnByValue: true } }));
      setTimeout(() => reject(new Error('Os testes demoraram demais.')), 600000);
    });
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails).slice(0, 600));
    const lista = res.result.value;
    let falhas = 0;
    console.log('\nTESTES DO THE LAST HUMAN\n');
    for (const t of lista) {
      if (!t.ok) falhas++;
      console.log(`${t.ok ? '  OK  ' : ' FALHA'}  ${t.nome}${t.info ? '  (' + t.info + ')' : ''}`);
    }
    console.log(`\n${lista.length - falhas} de ${lista.length} testes passaram.\n`);
    codigo = falhas ? 1 : 0;
  } catch (e) {
    console.error('Erro ao rodar os testes:', e.message);
  } finally {
    // fecha o jogo aberto pelo teste (e as janelas filhas dele)
    if (process.platform === 'win32') require('child_process').spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F']);
    else try { process.kill(proc.pid); } catch (e) { }
    setTimeout(() => process.exit(codigo), 300);
  }
})();
