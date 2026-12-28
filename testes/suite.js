// =====================================================
// TESTES AUTOMÁTICOS DO JOGO (roda dentro da página do jogo)
// Joga a campanha inteira apertando teclas de verdade, acelerado.
// Guarda e devolve o save e o ranking do jogador no final.
// =====================================================
(async () => {
  const R = [];
  const erros = [];
  const ok = (nome, cond, info = '') => { R.push({ nome, ok: !!cond, info: String(info) }); return !!cond; };
  const onErr = (e) => erros.push(String(e.message || e));
  window.addEventListener('error', onErr);
  const ce = console.error; console.error = (...a) => { erros.push(a.map(String).join(' ')); ce(...a); };

  // ---- guarda o que é do jogador ----
  const backup = { save: localStorage.getItem('tlh_save'), rank: localStorage.getItem('tlh_ranking') };
  const enviado = [];
  const sendOrig = Ranking.send;
  Ranking.send = async (e) => { enviado.push(e); return true; }; // nunca manda teste pro ranking online
  Sound.muted = true; Sound.stopMusic();
  localStorage.removeItem('tlh_save'); localStorage.removeItem('tlh_ranking');
  Game.save = loadSave();

  // ---- controle do tempo e do teclado ----
  let god = false;
  const STEP = 1 / 60;
  const segurando = new Set(); // teclas seguradas pelo teste (o jogo solta tudo se a janela perde o foco)
  const tick = () => {
    for (const k of segurando) Input.keys[k] = true;
    Input.update(); update(STEP);
    if (god && Game.state === 'play') for (const p of W.players) { p.hp = p.maxhp; p.invuln = Math.max(p.invuln, 0.2); }
  };
  const step = (n = 1) => { for (let i = 0; i < n; i++) tick(); render(); };
  const kd = (code, key = '') => { segurando.add(code); window.dispatchEvent(new KeyboardEvent('keydown', { code, key })); };
  const ku = (code, key = '') => { segurando.delete(code); window.dispatchEvent(new KeyboardEvent('keyup', { code, key })); };
  const press = (code, depois = 2) => { kd(code); step(1); ku(code); step(depois); };
  const ate = (cond, max = 3600) => { let n = 0; while (!cond() && n < max) { tick(); n++; } render(); return cond(); };
  const segundos = (s) => step(Math.round(s * 60));
  // fica colado no chefão atacando (os de longe ficam a uma distância)
  const colar = () => {
    if (!W.boss) return;
    const b = W.boss, longe = ['bow', 'emp'].includes(hero().weapon) ? 50 : 12;
    // procura um lugar livre (sem parede) ao redor do chefão, de preferência ao lado
    for (const a of [Math.PI, 0, Math.PI * 0.75, Math.PI * 0.25, -Math.PI * 0.75, -Math.PI * 0.25, Math.PI / 2, -Math.PI / 2]) {
      for (const d of [longe, 12]) {
        const x = b.x + Math.cos(a) * (b.r + d), y = b.y + 3 + Math.sin(a) * (b.r + d);
        if (!boxHits(x, y, W.player.hw, W.player.hh)) {
          W.player.x = x; W.player.y = y;
          W.player.facing = a + Math.PI; W.player.flip = Math.cos(W.player.facing) < 0; // olha para o chefão
          return;
        }
      }
    }
  };
  const pularHistoria = () => { let n = 0; while (Game.state === 'story' && n++ < 40) { const l = Game.story.lines[Game.story.i]; if (l && l.choice && Game.story.shown >= l.t.length) return true; press('Escape'); } return false; };

  try {
    // ---------- 1. abertura e menus ----------
    if (Game.state !== 'boot') setState('boot');
    press('Enter');
    ok('Abertura leva ao menu principal', Game.state === 'title', Game.state);
    const itens = STATES.title.items();
    ok('Menu tem NOVO JOGO, MULTIJOGADOR, RANKING, COMO JOGAR, CRÉDITOS', ['NOVO JOGO', 'MULTIJOGADOR', 'RANKING', 'COMO JOGAR', 'CRÉDITOS'].every((i) => itens.includes(i)), itens.join(', '));
    ok('Sem progresso, não aparece CONTINUAR', !itens.includes('CONTINUAR'));
    press('ArrowDown'); ok('Seta para baixo anda no menu', Game.menuIdx === 1);
    for (const alvo of ['COMO JOGAR', 'CRÉDITOS', 'RANKING']) {
      setState('title'); step(2);
      Game.menuIdx = STATES.title.items().indexOf(alvo); press('Enter');
      const st = Game.state; segundos(0.7); press('Enter'); segundos(0.2);
      if (Game.state !== 'title') { press('Escape'); segundos(0.2); }
      ok(`Tela ${alvo} abre e volta ao menu`, st !== 'title' && Game.state === 'title', `${st} -> ${Game.state}`);
    }

    // ---------- 2. novo jogo, termos de uso e escolha do herói ----------
    setState('title'); step(2);
    Game.menuIdx = 0; press('Enter');
    ok('NOVO JOGO começa a história', Game.state === 'story');
    press('Enter'); // termina de escrever a fala
    const temEscolha = Game.story.lines[0].choice && Game.story.shown >= Game.story.lines[0].t.length;
    ok('Primeira fala pergunta sobre os termos de uso', temEscolha);
    press('ArrowDown'); press('Enter');
    ok('Escolher LER OS TERMOS dá o bônus', Game.save.readTerms === true);
    pularHistoria(); if (Game.state === 'story') press('Escape');
    ok('História termina na escolha de herói', Game.state === 'select', Game.state);

    // ---------- 3. campanha completa (7 setores) ----------
    const tempos = [];
    for (let f = 0; f < PHASES.length; f++) {
      const ph = PHASES[f];
      ate(() => Game.state === 'select', 300);
      segundos(0.3);
      Game.charIdx = f % CHARACTERS.length;
      press('Enter');
      pularHistoria(); if (Game.state === 'story') press('Escape');
      if (!ok(`Setor ${ph.num}: a fase começa`, Game.state === 'play' && W.phase === ph, Game.state)) break;
      ok(`Setor ${ph.num}: tem robôs, ${ph.need}+ itens e kits de vida`, W.enemies.length > 10 && W.pickups.filter((p) => p.kind === 'item').length >= ph.need && W.pickups.some((p) => p.kind === 'health'),
        `${W.enemies.length} robôs`);
      god = true;
      // anda pela fase de verdade por alguns segundos (testa a IA dos robôs)
      kd('KeyD'); kd('KeyJ'); segundos(3); ku('KeyD'); ku('KeyJ');
      // pega os itens
      for (const it of W.pickups.filter((p) => p.kind === 'item')) { W.player.x = it.x; W.player.y = it.y; step(8); }
      ok(`Setor ${ph.num}: pegou ${ph.need} ${ph.item.plural.toLowerCase()} e o portão abriu`, W.collected >= ph.need && W.gateOpen, `${W.collected}/${ph.need}`);
      // entra na arena
      const L = W.level;
      W.player.x = (L.AX + 2) * T; W.player.y = (L.gy + 0.5) * T; step(3);
      ate(() => W.bossStarted, 120);
      ok(`Setor ${ph.num}: chefão aparece`, W.bossStarted && W.boss && W.boss.kind === ph.boss, W.boss && W.boss.kind);
      ate(() => W.boss && W.boss.active, 600);
      // luta de verdade por 12 segundos, colado no chefão
      const hp0 = W.boss.hp;
      const t0 = performance.now(); let quadros = 0;
      kd('KeyJ');
      for (let s = 0; s < 12 * 60 && W.boss; s++) {
        if (s % 20 === 0) colar();
        if (s % 240 === 0) { W.player.energy = 100; press('KeyK', 0); }
        tick(); if (s % 2 === 0) { render(); quadros++; }
      }
      ku('KeyJ');
      const ms = (performance.now() - t0) / (12 * 60);
      tempos.push(ms);
      ok(`Setor ${ph.num}: ${BOSSES[ph.boss].name.split(',')[0]} leva dano`, !W.boss || W.boss.hp < hp0, W.boss ? `${Math.round(hp0)} -> ${Math.round(W.boss.hp)}` : 'já derrotado');
      // termina a luta (a M.A.E. tem escudo: tira os nós de dados)
      if (W.boss) {
        W.enemies = W.enemies.filter((e) => e.type !== 'node');
        W.boss.shield = false;
        damageBoss(W.boss, W.boss.hp + 1, 0); // golpe final
        ate(() => Game.state === 'clear', 60 * 10);
      } else ate(() => Game.state === 'clear', 60 * 30);
      god = false;
      ok(`Setor ${ph.num}: vitória e tela de SETOR LIMPO`, Game.state === 'clear', Game.state);
      if (Game.state !== 'clear') break;
      segundos(1); press('Enter');
      if (f < PHASES.length - 1) {
        ok(`Setor ${ph.num}: escolha de evolução aparece`, Game.state === 'upgrade', Game.state);
        segundos(0.6); const antes = JSON.stringify(Game.save.upg); press('Enter');
        ok(`Setor ${ph.num}: evolução é aplicada`, JSON.stringify(Game.save.upg) !== antes, JSON.stringify(Game.save.upg));
        pularHistoria(); if (Game.state === 'story') press('Escape');
      }
    }
    ok('Desempenho: cada quadro de luta leva menos de 8 ms', Math.max(...tempos) < 8, tempos.map((t) => t.toFixed(2)).join(' / ') + ' ms');

    // ---------- 4. final, ranking e créditos ----------
    ok('História final abre depois do último chefão', Game.state === 'story', Game.state);
    pularHistoria();
    const escolha = Game.story && Game.story.lines[Game.story.i];
    ok('Final pergunta sobre os novos termos (3 finais)', escolha && escolha.choice && escolha.choice.length === 3);
    press('Enter'); // LER OS TERMOS
    ok('Escolha do final é registrada', Game.endingKind === 'read', Game.endingKind);
    pularHistoria(); if (Game.state === 'story') press('Escape');
    ate(() => Game.state !== 'story', 600);
    ok('Quem zera pela campanha completa entra no ranking (tela de nome)', Game.state === 'name', Game.state);
    for (const ch of 'TESTE') { kd('Key' + ch, ch); step(1); ku('Key' + ch, ch); step(1); }
    ok('Digitar o nome funciona', Game.nameText === 'TESTE', Game.nameText);
    kd('Enter', 'Enter'); step(1); ku('Enter', 'Enter'); step(2);
    ok('Ranking mostra a corrida', Game.state === 'ranking' && Ranking.local().some((r) => r.nome === 'TESTE'), Game.state);
    ok('Tempo da corrida foi contado', Ranking.local()[0] && Ranking.local()[0].tempo > 0, Ranking.local()[0] && formatTime(Ranking.local()[0].tempo));
    ok('Envio ao ranking online seria feito (bloqueado no teste)', enviado.length === 1);
    segundos(0.5); press('Enter');
    ok('Depois do ranking vêm os créditos', Game.state === 'credits', Game.state);
    ok('Save marca o jogo como zerado', Game.save.done === true && Game.save.unlocked === PHASES.length - 1);
    setState('title'); step(2);
    ok('Menu agora mostra CONTINUAR', STATES.title.items().includes('CONTINUAR'));

    // ---------- 5. pausa ----------
    Game.charIdx = 0; startPhase(0); segundos(0.5);
    press('Escape');
    ok('ESC pausa o jogo', Game.paused === true);
    const x0 = W.player.x; kd('KeyD'); segundos(0.5); ku('KeyD');
    ok('Na pausa o herói não anda', W.player.x === x0);
    press('Escape');
    ok('ESC de novo continua', Game.paused === false);

    // ---------- 6. derrota ----------
    W.player.invuln = 0; damagePlayer(99999, null);
    ate(() => Game.state === 'gameover', 300);
    ok('Perder toda a vida leva à tela de derrota', Game.state === 'gameover', Game.state);
    segundos(0.8); press('Enter');
    ok('TENTAR DE NOVO reinicia o setor', Game.state === 'play' && W.player.hp > 0);

    // ---------- 7. todos os heróis: ataque e especial ----------
    for (let i = 0; i < CHARACTERS.length; i++) {
      Game.charIdx = i; startPhase(i % PHASES.length, true); god = true;
      ate(() => W.boss && W.boss.active, 600);
      const h0 = W.boss.hp;
      kd('KeyJ');
      for (let s = 0; s < 6 * 60 && W.boss; s++) {
        if (s % 20 === 0) colar();
        tick();
      }
      ku('KeyJ');
      const h1 = W.boss ? W.boss.hp : 0;
      W.player.energy = 100; press('KeyK', 60);
      const usou = W.player.energy < 100;
      god = false;
      ok(`${CHARACTERS[i].name} (${CHARACTERS[i].weaponName.toLowerCase()}): ataque acerta e especial funciona`, h1 < h0 && usou, `${Math.round(h0)} -> ${Math.round(h1)}`);
    }

    // ---------- 8. sala multijogador ----------
    if (typeof canHost === 'function' && canHost()) {
      const okSala = await Net.host();
      ok('Multijogador: cria a sala na rede local', okSala && Net.role === 'host', Net.ips.join(' '));
      Net.leave(); setState('title');
    }

    // ---------- 8b. Dan não entra no chefão nem mata com um especial ----------
    Game.charIdx = 0; startPhase(0, true); god = true;
    ate(() => W.boss && W.boss.active, 900);
    { const b = W.boss; b.stunImmune = 1e9; const h0 = b.hp;
      W.player.x = b.x; W.player.y = b.y + 3; W.player.energy = 100; press('KeyK', 0);
      for (let i = 0; i < 60; i++) { W.player.x = b.x; W.player.y = b.y + 3; tick(); }
      const dano = h0 - (W.boss ? W.boss.hp : 0);
      const fora = Math.hypot(W.player.x - b.x, W.player.y - 3 - b.y) >= b.r;
      ok('Corpo do chefão é sólido e especial do Dan não mata de uma vez', fora && dano < h0 * 0.4, `dano ${Math.round(dano)} de ${h0}`); }
    god = false;

    // ---------- 9. versão e filtro de nomes ----------
    ok('Versão aparece no jogo', typeof VERSAO_JOGO === 'string' && /^\d+\.\d+\.\d+$/.test(VERSAO_JOGO), typeof VERSAO_JOGO !== 'undefined' && VERSAO_JOGO);
    ok('Ranking bloqueia nome ofensivo e aceita nome normal', Ranking.limparNome('P0RRA') === 'HUMANO' && Ranking.limparNome('CAROLA') === 'CAROLA');

    // ---------- 10. erros ----------
    ok('Nenhum erro de programa durante os testes', erros.length === 0, erros.slice(0, 3).join(' | '));
  } catch (e) {
    ok('Os testes rodaram até o fim', false, e.stack || e);
  } finally {
    god = false;
    Ranking.send = sendOrig;
    if (backup.save === null) localStorage.removeItem('tlh_save'); else localStorage.setItem('tlh_save', backup.save);
    if (backup.rank === null) localStorage.removeItem('tlh_ranking'); else localStorage.setItem('tlh_ranking', backup.rank);
    Game.save = loadSave();
    console.error = ce; window.removeEventListener('error', onErr);
    for (const k of Object.keys(Input.keys)) Input.keys[k] = false;
    setState('title');
  }
  return R;
})()
