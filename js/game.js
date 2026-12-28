// =====================================================
// THE LAST HUMAN - telas, menus, fluxo e loop principal
// =====================================================
const VERSAO_JOGO = '1.0.0';
const screenCv = document.getElementById('game');
const sctx = screenCv.getContext('2d');
const [buf, ctx] = makeCanvas(VW, VH);

function resize() {
  let s = Math.min(window.innerWidth / VW, window.innerHeight / VH);
  // no PC usa escala inteira (pixels perfeitos); no celular ocupa a tela toda
  if (s >= 1 && !Touch.active) s = Math.floor(s);
  s = Math.max(s, 0.5);
  screenCv.width = Math.round(VW * s);
  screenCv.height = Math.round(VH * s);
  sctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);

// ---------------- INPUT (teclado + controle) ----------------
const KEYMAP = {
  up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
  attack: ['KeyJ', 'KeyZ'], special: ['KeyK', 'KeyX'], dash: ['KeyL', 'KeyC', 'Space', 'ShiftLeft', 'ShiftRight'],
  confirm: ['Enter', 'NumpadEnter', 'KeyJ', 'KeyZ', 'Space'], back: ['Escape', 'Backspace'],
  pause: ['Escape', 'KeyP'], mute: ['KeyM'],
};
const Input = {
  keys: {}, taps: {}, cur: {}, prev: {}, any: false, tapList: [], typed: [], backTap: false,
  init() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'Backspace'].includes(e.code)) e.preventDefault();
      if (!e.repeat) { this.keys[e.code] = true; this.taps[e.code] = true; this.any = true; }
      if (Game.state === 'name' || Game.state === 'lanjoin') {
        if (e.key === 'Backspace') this.typed.push('\b');
        else if (e.key === 'Enter') this.typed.push('\n');
        else if (/^[a-zA-Z0-9 .!-]$/.test(e.key)) this.typed.push(e.key.toUpperCase());
      }
      Sound.init();
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    window.addEventListener('blur', () => { this.keys = {}; });
    window.addEventListener('pointerdown', () => { Sound.init(); this.any = true; });
  },
  update() {
    this.prev = this.cur; this.cur = {};
    for (const a in KEYMAP) this.cur[a] = KEYMAP[a].some((k) => this.keys[k] || this.taps[k]);
    this.taps = {};
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      const b = (i) => gp.buttons[i] && gp.buttons[i].pressed;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (ax < -0.4 || b(14)) this.cur.left = true;
      if (ax > 0.4 || b(15)) this.cur.right = true;
      if (ay < -0.4 || b(12)) this.cur.up = true;
      if (ay > 0.4 || b(13)) this.cur.down = true;
      if (b(0)) { this.cur.attack = true; this.cur.confirm = true; }
      if (b(2) || b(3)) this.cur.special = true;
      if (b(1) || b(4) || b(5)) this.cur.dash = true;
      if (b(1)) this.cur.back = true;
      if (b(9)) this.cur.pause = true;
      if (gp.buttons.some((x) => x.pressed)) this.any = true;
    }
    Touch.apply(this.cur);
    if (this.backTap) { this.cur.back = true; this.backTap = false; }
  },
  down(a) { return !!this.cur[a]; },
  pressed(a) { return !!this.cur[a] && !this.prev[a]; },
};

// ---------------- SAVE ----------------
function loadSave() {
  const base = () => ({ unlocked: 0, char: 0, done: false, upg: {}, upgTaken: [], readTerms: false, run: null, lastName: '' });
  try { return Object.assign(base(), JSON.parse(localStorage.getItem('tlh_save') || '{}')); }
  catch (e) { return base(); }
}
function writeSave() { try { localStorage.setItem('tlh_save', JSON.stringify(Game.save)); } catch (e) { } }

// true quando o jogo roda como programa (.exe) em vez de no navegador
const IS_DESKTOP = /Electron/i.test(navigator.userAgent);
// app Android (Capacitor): permite fechar o jogo e usar o botão voltar
const CAP_APP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
// posição da foto do autor na tela de créditos (em pixels do jogo)
const CREDIT_PHOTO = { x: 36, y: 62, s: 72 };

const Game = {
  state: 'boot', st: 0, t: 0, save: loadSave(), menuIdx: 0, phaseIdx: 0, charIdx: 0,
  paused: false, pauseIdx: 0, story: null, endingKind: null, lastEntry: null,
};
Game.charIdx = Game.save.char || 0;

function hero() { return CHARACTERS[Game.charIdx]; }
function setState(s) { Game.state = s; Game.st = 0; Game.menuIdx = 0; if (STATES[s].enter) STATES[s].enter(); }

function startStory(lines, next, music) {
  Game.story = { lines, i: 0, shown: 0, acc: 0, next, ci: 0 };
  if (music) Sound.playMusic(music);
  setState('story');
}

function startPhase(idx, atBoss = false) {
  Game.phaseIdx = idx;
  resetWorld();
  const ph = PHASES[idx];
  W.phase = ph;
  W.theme = THEMES[ph.theme];
  W.level = generateLevel(ph);
  bakeLevel(W.level, ph.theme);
  const L = W.level;
  W.player = makePlayer(hero(), L.start.x * T + 8, L.start.y * T + 8, ph.num, Game.save.upg || {});
  W.players = [W.player];
  if (Game.save.readTerms) W.player.energy = 100; // bônus de quem leu os termos de uso
  for (const e of L.enemies) W.enemies.push(makeEnemy(e.type, e.x * T + 8, e.y * T + 8));
  if (!atBoss) for (const it of L.items) W.pickups.push({ kind: 'item', x: it.x * T + 8, y: it.y * T + 10, t: rand(0, 3) });
  for (const h of L.health) W.pickups.push({ kind: 'health', x: h.x * T + 8, y: h.y * T + 10, t: 0 });
  initAmbient();
  if (atBoss) {
    W.collected = ph.need; W.gateOpen = true;
    W.player.x = (L.AX + 1.6) * T; W.player.y = (L.gy + 0.5) * T;
    W.player.energy = 100;
    startBossFight();
  } else {
    Sound.playMusic('level');
    W.msg = { title: 'SETOR ' + ph.num, sub: ph.name, t: ph.num > 1 ? 4 : 3 };
    if (ph.num > 1) W.msg.extra = 'HERÓI NÍVEL ' + ph.num + ': DANO +' + Math.round((W.player.power - 1) * 100) + '%  |  VIDA +' + Math.round((W.player.maxhp / hero().hp - 1) * 100) + '%';
    W.hint = ph.num === 1 ? 9 : 4;
  }
  updateCamera(0, true);
  Game.paused = false;
  setState('play');
}

// ---------------- MENUS ----------------
function menuNav(n) {
  if (Input.pressed('up')) { Game.menuIdx = (Game.menuIdx + n - 1) % n; Sound.play('select'); }
  if (Input.pressed('down')) { Game.menuIdx = (Game.menuIdx + 1) % n; Sound.play('select'); }
}
// toque em um item de menu: devolve o índice tocado ou -1
function menuTap() {
  for (const h of Game.menuHits || []) if (tapIn(h.x, h.y, h.w, h.h)) return h.i;
  return -1;
}
// texto diferente para teclado e para toque
const K = (teclado, toque) => (Touch.active ? toque : teclado);
function drawButton(ctx, label, x, y, w, h, col = '#ffd040') {
  orect(ctx, x, y, w, h, 'rgba(20,14,40,0.9)', col);
  Font.draw(ctx, label, x + w / 2, y + Math.floor(h / 2) - 3, col, 1, 'center');
}
function drawMenu(ctx, items, x, y, idx, gap = 13) {
  Game.menuHits = items.map((it, i) => ({ x: x - 90, y: y + i * gap - 3, w: 180, h: gap, i }));
  items.forEach((it, i) => {
    const sel = i === idx;
    const col = sel ? '#ffd040' : '#b8b0d0';
    if (sel) Font.draw(ctx, '>', x - Font.width(it) / 2 - 12 + (Math.floor(Game.t * 4) % 2), y + i * gap, '#ffd040');
    Font.draw(ctx, it, x, y + i * gap, col, 1, 'center', '#000');
  });
}
function drawLogo(ctx, y) {
  const t = Game.t;
  const glitch = Math.sin(t * 3.1) > 0.93;
  if (glitch) {
    Font.draw(ctx, 'THE LAST HUMAN', VW / 2 - 2, y, '#ff2a4d', 4, 'center');
    Font.draw(ctx, 'THE LAST HUMAN', VW / 2 + 2, y, '#40f0ff', 4, 'center');
  }
  Font.draw(ctx, 'THE LAST HUMAN', VW / 2 + 2, y + 2, '#14101c', 4, 'center');
  Font.draw(ctx, 'THE LAST HUMAN', VW / 2, y, '#f4f0ff', 4, 'center');
  prect(ctx, 40, y + 31, VW - 80, 1, '#ff2a4d');
}

const STATES = {
  boot: {
    update() { if (Input.any) { Input.any = false; Sound.init(); Sound.playMusic('title'); setState('title'); } },
    draw(ctx) {
      prect(ctx, 0, 0, VW, VH, '#05040a');
      drawLogo(ctx, 70);
      if (Math.floor(Game.t * 2) % 2) Font.draw(ctx, K('PRESSIONE QUALQUER TECLA', 'TOQUE NA TELA PARA COMEÇAR'), VW / 2, 130, '#ffd040', 1, 'center');
      Font.draw(ctx, Touch.active ? 'JOGUE COM O CELULAR DEITADO E O SOM LIGADO' : IS_DESKTOP ? 'F11 ALTERNA TELA CHEIA | M LIGA/DESLIGA O SOM' : 'RECOMENDADO: TELA CHEIA (F11) E SOM LIGADO', VW / 2, 190, '#6a6080', 1, 'center');
    },
  },

  title: {
    enter() { Sound.playMusic('title'); },
    items() {
      const it = ['NOVO JOGO'];
      if (Game.save.unlocked > 0 || Game.save.done) it.push('CONTINUAR');
      it.push('MULTIJOGADOR', 'RANKING', 'COMO JOGAR', 'CRÉDITOS');
      if (IS_DESKTOP || CAP_APP) it.push('SAIR');
      return it;
    },
    update() {
      const items = this.items();
      menuNav(items.length);
      const tap = menuTap();
      if (tap >= 0) Game.menuIdx = tap;
      if (Input.pressed('confirm') || tap >= 0) {
        Sound.play('confirm');
        const it = items[Game.menuIdx];
        if (it === 'NOVO JOGO') {
          // novo jogo: zera evolução e começa uma corrida válida para o ranking
          Game.phaseIdx = 0; Game.endingKind = null;
          Object.assign(Game.save, { upg: {}, upgTaken: [], readTerms: false, run: { time: 0, kills: 0, next: 0, valid: true } });
          writeSave();
          startStory(STORY_INTRO, () => setState('select'));
        }
        else if (it === 'RANKING') { Game.rankNext = null; setState('ranking'); }
        else if (it === 'MULTIJOGADOR') { Game.lanMsg = ''; setState('lanmenu'); }
        else if (it === 'CONTINUAR') { Game.phaseIdx = Math.min(Game.save.unlocked, PHASES.length - 1); setState('select'); }
        else if (it === 'COMO JOGAR') setState('howto');
        else if (it === 'SAIR') quitGame();
        else setState('credits');
      }
    },
    draw(ctx) {
      drawSkyBg(ctx, Game.t, { eyeX: VW - 52, eyeY: 112, eyeSize: 20 });
      prect(ctx, 0, 0, VW, VH, 'rgba(5,3,12,0.25)');
      drawLogo(ctx, 26);
      Font.draw(ctx, '2049: A INTELIGÊNCIA ARTIFICIAL SAIU DO CONTROLE', VW / 2, 66, '#ff8aa0', 1, 'center', '#000');
      prect(ctx, 0, 170, VW, 46, '#0c0718');
      CHARACTERS.forEach((c, i) => {
        const bob = Math.floor(Game.t * 3 + i) % 2;
        drawHeroBody(ctx, c, 6 + i * 19, 150 - bob, 20, bob ? 1 : 2);
      });
      for (let i = 0; i < 3; i++) {
        const fr = SPR.enemies.walker[Math.floor(Game.t * 5 + i) % 2].img;
        ctx.save(); ctx.translate(VW - 22 - i * 24, 0); ctx.scale(-1, 1);
        ctx.drawImage(fr, 0, 150, 20, 20); ctx.restore();
      }
      Font.draw(ctx, 'UM JOGO DE CARLOS DANIEL', VW / 2, 190, '#c8c0e0', 1, 'center', '#000');
      Font.draw(ctx, 'V' + VERSAO_JOGO, VW - 4, 4, '#5a5078', 1, 'right');
      const items = this.items();
      prect(ctx, VW / 2 - 70, 78, 140, items.length * 13 + 10, 'rgba(10,6,20,0.75)');
      drawMenu(ctx, items, VW / 2, 84, Game.menuIdx);
      Font.draw(ctx, K('↑↓ ESCOLHER   ENTER CONFIRMAR   M SOM', 'TOQUE EM UMA OPÇÃO'), VW / 2, 203, '#8a80a8', 1, 'center');
    },
  },

  howto: {
    update() { if (Input.pressed('confirm') || Input.pressed('back') || anyTap()) { Sound.play('select'); setState('title'); } },
    draw(ctx) {
      prect(ctx, 0, 0, VW, VH, '#0a0818');
      Font.draw(ctx, 'COMO JOGAR', VW / 2, 10, '#ffd040', 2, 'center', '#000');
      const L = Touch.active ? [
        ['MOVER', 'ARRASTE O DEDO NO LADO ESQUERDO'],
        ['ATACAR', 'BOTÃO ATQ (SEGURE PARA REPETIR)'],
        ['ESPECIAL', 'BOTÃO ESP (QUANDO A BARRA ENCHER)'],
        ['ESQUIVA', 'BOTÃO ESQ (FICA INVENCÍVEL)'],
        ['PAUSA', 'BOTÃO II NO TOPO DA TELA'],
        ['DICA', 'TOCAR NO LADO DIREITO TAMBÉM ATACA'],
      ] : [
        ['MOVER', 'WASD OU SETAS'],
        ['ATACAR', 'J OU Z (SEGURE PARA ATAQUE CONTÍNUO)'],
        ['ESPECIAL', 'K OU X (QUANDO A BARRA AMARELA ENCHER)'],
        ['ESQUIVA', 'L, C, ESPAÇO OU SHIFT (FICA INVENCÍVEL)'],
        ['PAUSA', 'ESC OU P'],
        ['SOM', 'M LIGA/DESLIGA'],
        ['CONTROLE', 'A ATACA | B ESQUIVA | X/Y ESPECIAL'],
      ];
      L.forEach(([a, b], i) => { Font.draw(ctx, a, 30, 40 + i * 13, '#40f0ff'); Font.draw(ctx, b, 100, 40 + i * 13, '#ffffff'); });
      const tips = [
        'CADA SETOR TEM 5 ITENS ESCONDIDOS. SIGA A SETA AMARELA.',
        'COM TODOS OS ITENS, O PORTÃO VERMELHO ABRE: É A ARENA DO CHEFÃO.',
        'ACERTAR ROBÔS ENCHE SUA BARRA DE ESPECIAL MAIS RÁPIDO.',
        'KITS BRANCOS COM CRUZ VERMELHA RECUPERAM VIDA.',
        'CÍRCULOS PISCANDO NO CHÃO = VAI CAIR ALGO AÍ. SAIA!',
      ];
      tips.forEach((t, i) => Font.draw(ctx, '★ ' + t, 22, 140 + i * 11, '#c8c0e0'));
      Font.draw(ctx, K('ENTER PARA VOLTAR', 'TOQUE PARA VOLTAR'), VW / 2, 204, '#8a80a8', 1, 'center');
    },
  },

  credits: {
    update() {
      if (Input.pressed('confirm') || Input.pressed('back') || (anyTap() && Game.st > 0.3)) {
        Sound.play('select');
        Game.endMode = false;
        setState('title');
      }
    },
    draw(ctx) {
      drawSkyBg(ctx, Game.t, { eye: false });
      prect(ctx, 0, 0, VW, VH, 'rgba(5,3,12,0.6)');
      if (Game.endMode) {
        Font.draw(ctx, 'FIM', VW / 2, 6, '#ffd040', 3, 'center', '#000');
        const run = Game.save.run || { time: 0, kills: 0 };
        Font.draw(ctx, Game.endingKind ? 'VOCÊ CONSEGUIU O ' + ENDING_TITLES[Game.endingKind] : 'A HUMANIDADE ESTÁ A SALVO. POR ENQUANTO.', VW / 2, 32, Game.endingKind === 'read' ? '#6aff8a' : '#ffffff', 1, 'center', '#000');
        Font.draw(ctx, 'HERÓI: ' + hero().name + '   ROBÔS: ' + run.kills + '   TEMPO: ' + formatTime(run.time), VW / 2, 46, '#40f0ff', 1, 'center', '#000');
      } else {
        drawLogo(ctx, 12);
      }
      // foto do autor
      const fx = CREDIT_PHOTO.x, fy = CREDIT_PHOTO.y, fs = CREDIT_PHOTO.s;
      orect(ctx, fx - 2, fy - 2, fs + 4, fs + 4, '#ffd040', '#000');
      if (!CustomArt.credito) drawHeroPortrait(ctx, CHARACTERS[0], fx, fy, fs);
      Font.draw(ctx, 'FEITO POR', 124, 70, '#ffd040', 1, 'left', '#000');
      Font.draw(ctx, 'CARLOS DANIEL', 124, 82, '#ffffff', 2, 'left', '#000');
      Font.draw(ctx, 'DESENVOLVIDO POR CARLOS DANIEL', 124, 104, '#c8c0e0', 1, 'left', '#000');
      Font.draw(ctx, 'MÚSICA: IA', 124, 116, '#8a80a8', 1, 'left', '#000');
      Font.draw(ctx, 'IMAGENS GERADAS POR IA', 124, 126, '#8a80a8', 1, 'left', '#000');
      Font.draw(ctx, 'ELENCO', VW / 2, 146, '#ffd040', 1, 'center', '#000');
      Font.draw(ctx, CHARACTERS.map((c) => c.name).join('  ·  ').replace(/·/g, '|'), VW / 2, 158, '#ffffff', 1, 'center', '#000');
      Font.draw(ctx, 'NENHUMA GELADEIRA FOI FERIDA NA PRODUÇÃO DESTE JOGO.', VW / 2, 178, '#8a80a8', 1, 'center', '#000');
      Font.draw(ctx, K('ENTER PARA VOLTAR', 'TOQUE PARA VOLTAR'), VW / 2, 200, '#8a80a8', 1, 'center');
    },
  },

  select: {
    enter() { Sound.playMusic('title'); },
    update() {
      const n = CHARACTERS.length;
      if (Input.pressed('left')) { Game.charIdx = (Game.charIdx + n - 1) % n; Sound.play('select'); }
      if (Input.pressed('right')) { Game.charIdx = (Game.charIdx + 1) % n; Sound.play('select'); }
      const maxPh = Math.min(Game.save.done ? PHASES.length - 1 : Game.save.unlocked, PHASES.length - 1);
      if (maxPh > 0) {
        if (Input.pressed('up')) { Game.phaseIdx = Math.min(maxPh, Game.phaseIdx + 1); Sound.play('select'); }
        if (Input.pressed('down')) { Game.phaseIdx = Math.max(0, Game.phaseIdx - 1); Sound.play('select'); }
      }
      // toque: no herói escolhe; no mesmo herói de novo (ou em JOGAR) começa
      let go = false;
      CHARACTERS.forEach((c, i) => {
        if (tapIn(9 + i * 62, 28, 56, 60)) { if (i === Game.charIdx) go = true; else { Game.charIdx = i; Sound.play('select'); } }
      });
      if (Touch.active && tapIn(VW - 74, 2, 70, 18)) go = true;
      if (maxPh > 0 && tapIn(20, 190, VW - 40, 12)) { Game.phaseIdx = (Game.phaseIdx + 1) % (maxPh + 1); Sound.play('select'); }
      if (Input.pressed('back') || (Touch.active && tapIn(2, 2, 58, 18))) { Sound.play('select'); setState('title'); return; }
      if ((Input.pressed('confirm') || go) && Game.st > 0.2) {
        Sound.play('confirm');
        Game.save.char = Game.charIdx;
        const run = Game.save.run;
        if (run && run.valid && Game.phaseIdx !== run.next) run.valid = false;
        writeSave();
        const ph = PHASES[Game.phaseIdx];
        startStory(ph.intro, () => startPhase(Game.phaseIdx));
      }
    },
    draw(ctx) {
      prect(ctx, 0, 0, VW, VH, '#0c0a18');
      for (let i = 0; i < 20; i++) prect(ctx, 0, i * 11, VW, 1, '#120f22');
      Font.draw(ctx, 'ESCOLHA SEU HERÓI', VW / 2, 6, '#ffd040', 2, 'center', '#000');
      CHARACTERS.forEach((c, i) => {
        const sel = i === Game.charIdx;
        const x = 9 + i * 62, y = 28;
        const bob = sel ? Math.round(Math.sin(Game.t * 6)) : 0;
        orect(ctx, x, y + bob, 56, 60, sel ? '#2a2248' : '#18142a', sel ? '#ffd040' : '#3a3258');
        drawHeroPortrait(ctx, c, x + 4, y + 2 + bob, 48, 0);
        Font.draw(ctx, c.name, x + 28, y + 50 + bob, sel ? '#ffd040' : '#a8a0c8', 1, 'center');
      });
      const c = hero();
      const py = 96;
      orect(ctx, 8, py, VW - 16, 94, '#141026', '#3a3258');
      Font.draw(ctx, c.name + ' - ' + c.title, 16, py + 6, '#ffd040', 1);
      Font.draw(ctx, 'ARMA: ' + c.weaponName, 16, py + 19, '#40f0ff');
      Font.draw(ctx, c.perk, 16, py + 30, '#c8c0e0');
      Font.draw(ctx, 'ESPECIAL: ' + c.special, 16, py + 43, '#ff8aa0');
      Font.wrap(c.specialDesc, 36).forEach((l, i) => Font.draw(ctx, l, 16, py + 54 + i * 10, '#c8c0e0'));
      c.bio.forEach((l, i) => Font.draw(ctx, l, 16, py + 75 + i * 10, '#8a80a8'));
      const wf = 1 + (Math.floor(Game.t * 6) % 2);
      ctx.save(); ctx.translate(318, py + 62); ctx.scale(2, 2);
      drawHeroBody(ctx, c, 0, 0, 16, wf);
      ctx.translate(11, 8); drawWeaponLocal(ctx, c.weapon, { atkT: 0 });
      ctx.restore();
      const stats = [['VIDA', c.stats.vida, '#e83a4a'], ['FORÇA', c.stats.forca, '#ff9a30'], ['VELOC.', c.stats.veloc, '#40f0ff'], ['ALCANCE', c.stats.alcance, '#6aff8a']];
      stats.forEach(([n, v, col], i) => {
        const sy = py + 19 + i * 14;
        Font.draw(ctx, n, 250, sy, '#ffffff');
        for (let k = 0; k < 5; k++) orect(ctx, 300 + k * 13, sy, 10, 6, k < v ? col : '#241e3a', '#000');
      });
      const maxPh = Math.min(Game.save.done ? PHASES.length - 1 : Game.save.unlocked, PHASES.length - 1);
      const ph = PHASES[Game.phaseIdx];
      const lvTxt = ph.num > 1 ? '  |  NÍVEL ' + ph.num + ' (+' + Math.round((heroStats(ph.num, Game.save.upg).power - 1) * 100) + '% DANO)' : '';
      Font.draw(ctx, (maxPh > 0 ? K('↑↓ ', '< > ') : '') + 'SETOR ' + ph.num + ': ' + ph.name + lvTxt, VW / 2, 196, maxPh > 0 ? '#ffd040' : '#c8c0e0', 1, 'center', '#000');
      Font.draw(ctx, K('←→ ESCOLHER   ENTER COMEÇAR   ESC VOLTAR', 'TOQUE NO HERÓI | TOQUE DE NOVO OU EM JOGAR'), VW / 2, 207, '#8a80a8', 1, 'center');
      if (Touch.active) {
        drawButton(ctx, '< VOLTAR', 4, 4, 54, 14, '#c8c0e0');
        drawButton(ctx, 'JOGAR >', VW - 72, 4, 66, 14, '#6aff8a');
      }
    },
  },

  story: {
    update(dt) {
      const s = Game.story;
      const line = s.lines[s.i];
      if (!line) { s.next(); return; }
      const total = line.t.length;
      if (s.shown < total) {
        s.acc += dt * 50;
        while (s.acc >= 1 && s.shown < total) { s.acc -= 1; s.shown++; if (s.shown % 3 === 0 && line.t[s.shown - 1] !== ' ') Sound.play('blip'); }
      }
      // fala com escolha: mostra as opções quando o texto termina
      if (line.choice && s.shown >= total) {
        const n = line.choice.length;
        if (Input.pressed('up')) { s.ci = (s.ci + n - 1) % n; Sound.play('select'); }
        if (Input.pressed('down')) { s.ci = (s.ci + 1) % n; Sound.play('select'); }
        const tap = menuTap();
        if (tap >= 0) s.ci = tap;
        if (Input.pressed('confirm') || tap >= 0) {
          const c = line.choice[s.ci];
          Sound.play('confirm');
          if (c.readTerms) { Game.save.readTerms = true; writeSave(); }
          if (c.ending) Game.endingKind = c.ending;
          s.lines = s.lines.slice(0, s.i + 1).concat(c.lines, s.lines.slice(s.i + 1));
          s.i++; s.shown = 0; s.acc = 0; s.ci = 0;
        }
        return;
      }
      if (Input.pressed('back') || (Touch.active && tapIn(VW - 90, 0, 90, 18))) {
        Sound.play('select');
        // pular leva até a próxima escolha (se houver); senão termina
        const ci = s.lines.findIndex((l, k) => k > s.i && l.choice);
        if (ci >= 0) { s.i = ci; s.shown = s.lines[ci].t.length; s.ci = 0; } else s.next();
        return;
      }
      if (Input.pressed('confirm') || Input.pressed('attack') || anyTap()) {
        if (s.shown < total) s.shown = total;
        else {
          s.i++; s.shown = 0; s.acc = 0;
          Sound.play('select');
          if (s.i >= s.lines.length) s.next();
        }
      }
    },
    draw(ctx) {
      const s = Game.story;
      const line = s.lines[Math.min(s.i, s.lines.length - 1)];
      if (!line) { prect(ctx, 0, 0, VW, VH, '#000'); return; }
      drawScene(ctx, line.scene, Game.t, PHASES[Game.phaseIdx]);
      drawDialog(ctx, line, s.shown, hero(), Game.t);
      if (line.choice && s.shown >= line.t.length) {
        const opts = line.choice.map((c) => c.label);
        prect(ctx, VW / 2 - 92, 92, 184, opts.length * 15 + 12, 'rgba(10,6,20,0.92)');
        drawMenu(ctx, opts, VW / 2, 99, s.ci || 0, 15);
      }
      if (s.shown >= line.t.length && Math.floor(Game.t * 3) % 2) Font.draw(ctx, '▼', VW - 18, 200, '#ffd040');
      if (Touch.active) {
        Font.draw(ctx, (s.i + 1) + '/' + s.lines.length, VW - 70, 7, '#6a6080', 1, 'right', '#000');
        drawButton(ctx, 'PULAR >>', VW - 62, 3, 58, 13, '#c8c0e0');
      } else Font.draw(ctx, (s.i + 1) + '/' + s.lines.length + '  ESC PULAR', VW - 10, 6, '#6a6080', 1, 'right', '#000');
    },
  },

  play: {
    update(dt) {
      if (Game.paused) {
        const items = pauseItems();
        if (Input.pressed('up')) { Game.pauseIdx = (Game.pauseIdx + items.length - 1) % items.length; Sound.play('select'); }
        if (Input.pressed('down')) { Game.pauseIdx = (Game.pauseIdx + 1) % items.length; Sound.play('select'); }
        const tap = menuTap();
        if (tap >= 0) Game.pauseIdx = tap;
        if (Input.pressed('back') || Input.pressed('pause')) Game.paused = false;
        else if (Input.pressed('confirm') || tap >= 0) {
          Sound.play('confirm');
          const it = items[Game.pauseIdx];
          if (it === 'CONTINUAR') Game.paused = false;
          else if (it === 'REINICIAR SETOR') { startPhase(Game.phaseIdx); return; }
          else if (it.startsWith('SOM')) Sound.toggleMute();
          else if (it === 'SAIR DA SALA') { Net.leave(); Sound.stopMusic(); setState('lanmenu'); return; }
          else { setState('title'); return; }
        }
        if (!W.mp) return; // no multijogador a partida continua rodando
      } else if (Input.pressed('pause') && W.deathT < 0 && W.clearT < 0) {
        Game.paused = true; Game.pauseIdx = 0; Touch.releaseAll(); Sound.play('select');
        if (!W.mp) return;
      }
      if (W.client) { Net.clientTick(dt); return; }
      if (Net.role === 'host' && W.mp) Net.hostTick(dt);
      updateWorld(dt);
      if (!W.mp && Game.save.run) Game.save.run.time += dt;
      if (W.deathT >= 0) { W.deathT -= dt; if (W.deathT < 0) { if (W.mp) endMP('gameover'); else setState('gameover'); } }
      if (W.clearT >= 0) { W.clearT -= dt; if (W.clearT < 0) { if (W.mp) endMP('clear'); else setState('clear'); } }
    },
    draw(ctx) {
      drawWorld(ctx);
      drawHUD(ctx);
      Touch.draw(ctx);
      if (Game.paused) {
        prect(ctx, 0, 0, VW, VH, 'rgba(0,0,0,0.65)');
        Font.draw(ctx, 'PAUSA', VW / 2, 50, '#ffd040', 3, 'center', '#000');
        drawMenu(ctx, pauseItems(), VW / 2, 90, Game.pauseIdx, 14);
        if (W.mp) Font.draw(ctx, 'NO MULTIJOGADOR A PARTIDA NÃO PARA', VW / 2, 74, '#ff8aa0', 1, 'center');
        Font.draw(ctx, 'SETOR ' + W.phase.num + ': ' + W.phase.name, VW / 2, 160, '#8a80a8', 1, 'center');
      }
    },
  },

  gameover: {
    enter() { Sound.stopMusic(); if (Game.save.run) Game.save.run.kills += W.kills; writeSave(); },
    update() {
      menuNav(3);
      const tap = Game.st > 0.6 ? menuTap() : -1;
      if (tap >= 0) Game.menuIdx = tap;
      if ((Input.pressed('confirm') || tap >= 0) && Game.st > 0.6) {
        Sound.play('confirm');
        if (Game.menuIdx === 0) startPhase(Game.phaseIdx, W.bossStarted);
        else if (Game.menuIdx === 1) setState('select');
        else setState('title');
      }
    },
    draw(ctx) {
      drawWorld(ctx);
      prect(ctx, 0, 0, VW, VH, 'rgba(30,0,10,0.75)');
      Font.draw(ctx, 'VOCÊ FOI DELETADO', VW / 2, 46, '#ff2a4d', 3, 'center', '#000');
      const jokes = ['A M.A.E. ADICIONOU VOCÊ À LIXEIRA.', 'OS ROBÔS ESTÃO FAZENDO UMA DANCINHA.', 'SEU PROGRESSO FOI... TERCEIRIZADO.', 'ERRO 418: HUMANO NÃO ENCONTRADO.'];
      Font.draw(ctx, jokes[Game.phaseIdx % jokes.length], VW / 2, 80, '#ffb0c0', 1, 'center', '#000');
      const items = [W.bossStarted ? 'TENTAR DE NOVO (DIRETO NO CHEFÃO)' : 'TENTAR DE NOVO', 'TROCAR DE HERÓI', 'MENU PRINCIPAL'];
      drawMenu(ctx, items, VW / 2, 112, Game.menuIdx, 14);
    },
  },

  // ======================= MULTIJOGADOR =======================
  lanmenu: {
    enter() { Sound.playMusic('title'); },
    items() { return ['CRIAR SALA', 'ENTRAR NUMA SALA', 'NOME: ' + Net.myName(), 'VOLTAR']; },
    update() {
      const items = this.items();
      menuNav(items.length);
      const tap = menuTap();
      if (tap >= 0) Game.menuIdx = tap;
      if (Input.pressed('back')) { setState('title'); return; }
      if ((Input.pressed('confirm') || tap >= 0) && !Game.lanBusy) {
        Sound.play('confirm');
        Game.lanMsg = '';
        const it = items[Game.menuIdx];
        if (it === 'CRIAR SALA') {
          Game.lanBusy = true;
          Net.host().then((ok) => { Game.lanBusy = false; if (ok) setState('lanlobby'); else Game.lanMsg = Net.status; });
        } else if (it === 'ENTRAR NUMA SALA') { Net.status = ''; setState('lanjoin'); }
        else if (it.startsWith('NOME')) {
          Game.nameCb = (n) => { Game.save.lastName = n; writeSave(); setState('lanmenu'); };
          setState('name');
        } else setState('title');
      }
    },
    draw(ctx) {
      drawSkyBg(ctx, Game.t, { eye: false });
      prect(ctx, 0, 0, VW, VH, 'rgba(5,3,12,0.65)');
      Font.draw(ctx, 'MULTIJOGADOR', VW / 2, 10, '#ffd040', 3, 'center', '#000');
      Font.draw(ctx, 'ATÉ 4 HERÓIS NO MESMO WI-FI (OU NO ROTEADOR DE UM CELULAR)', VW / 2, 40, '#c8c0e0', 1, 'center', '#000');
      prect(ctx, VW / 2 - 90, 58, 180, 66, 'rgba(10,6,20,0.85)');
      drawMenu(ctx, this.items(), VW / 2, 64, Game.menuIdx, 14);
      const info = [
        'CRIAR SALA: ESTE APARELHO VIRA O ANFITRIÃO (PC COM O .EXE OU APP ANDROID).',
        'ENTRAR: DIGITE O IP QUE APARECE NA TELA DE QUEM CRIOU A SALA.',
        'TODOS PRECISAM ESTAR CONECTADOS NA MESMA REDE.',
      ];
      info.forEach((l, i) => Font.draw(ctx, l, VW / 2, 140 + i * 11, '#8a80a8', 1, 'center'));
      const msg = Game.lanBusy ? 'ABRINDO A SALA...' : Game.lanMsg;
      if (msg) Font.draw(ctx, msg, VW / 2, 182, '#ff8aa0', 1, 'center', '#000');
      Font.draw(ctx, K('↑↓ ESCOLHER   ENTER CONFIRMAR   ESC VOLTAR', 'TOQUE EM UMA OPÇÃO'), VW / 2, 204, '#6a6080', 1, 'center');
    },
  },

  lanjoin: {
    enter() { Game.lanIp = Game.save.lastIp || '192.168.'; Input.typed = []; Game.ipCur = { x: 0, y: 0 }; },
    update() {
      const add = (ch) => { if (Game.lanIp.length < 15) { Game.lanIp += ch; Sound.play('blip'); } };
      const del = () => { Game.lanIp = Game.lanIp.slice(0, -1); Sound.play('select'); };
      const go = () => { const ip = Game.lanIp.trim(); if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) { Net.status = 'DIGITE UM IP COMPLETO, EX: 192.168.0.10'; Sound.play('warn'); return; } Net.join(ip); };
      const back = () => { Net.leave(); setState('lanmenu'); };
      const typed = Input.typed.splice(0);
      for (const t of typed) { if (t === '\b') del(); else if (t === '\n') go(); else if (/[0-9.]/.test(t)) add(t); }
      const rows = IP_ROWS, c = Game.ipCur;
      if (Input.pressed('up')) { c.y = (c.y + rows.length - 1) % rows.length; c.x = Math.min(c.x, rows[c.y].length - 1); }
      if (Input.pressed('down')) { c.y = (c.y + 1) % rows.length; c.x = Math.min(c.x, rows[c.y].length - 1); }
      if (Input.pressed('left')) c.x = (c.x + rows[c.y].length - 1) % rows[c.y].length;
      if (Input.pressed('right')) c.x = (c.x + 1) % rows[c.y].length;
      const press = (k) => { if (k === 'APAGAR') del(); else if (k === 'ENTRAR') go(); else if (k === 'VOLTAR') back(); else add(k); };
      if (Input.pressed('back') && !typed.length) { back(); return; }
      if (Input.pressed('confirm') && !typed.length) press(rows[c.y][c.x]);
      for (const k of ipKeyRects()) if (tapIn(k.x, k.y, k.w, k.h)) { c.x = k.cx; c.y = k.cy; press(k.key); }
    },
    draw(ctx) {
      prect(ctx, 0, 0, VW, VH, '#0c0a18');
      Font.draw(ctx, 'ENTRAR NUMA SALA', VW / 2, 8, '#ffd040', 2, 'center', '#000');
      Font.draw(ctx, 'IP DA SALA (APARECE NA TELA DE QUEM CRIOU):', VW / 2, 30, '#c8c0e0', 1, 'center');
      orect(ctx, VW / 2 - 70, 42, 140, 18, '#18142a', '#ffd040');
      Font.draw(ctx, Game.lanIp + (Math.floor(Game.t * 3) % 2 ? '_' : ' '), VW / 2, 48, '#ffffff', 1, 'center');
      for (const k of ipKeyRects()) {
        const sel = k.cx === Game.ipCur.x && k.cy === Game.ipCur.y;
        orect(ctx, k.x, k.y, k.w, k.h, sel ? '#ffd040' : '#221c3a', '#3a3258');
        Font.draw(ctx, k.key, k.x + k.w / 2, k.y + Math.floor(k.h / 2) - 3, sel ? '#14101c' : '#ffffff', 1, 'center');
      }
      if (Net.status) Font.draw(ctx, Net.status, VW / 2, 194, Net.status.startsWith('CONECT') ? '#40f0ff' : '#ff8aa0', 1, 'center', '#000');
      Font.draw(ctx, K('DIGITE O IP E APERTE ENTER', 'TOQUE NOS NÚMEROS E EM ENTRAR'), VW / 2, 206, '#6a6080', 1, 'center');
    },
  },

  lanlobby: {
    enter() { Sound.playMusic('title'); },
    update() {
      const host = Net.role === 'host';
      if (!Net.role) { setState('lanmenu'); return; }
      const n = CHARACTERS.length;
      let heroChanged = false;
      if (Input.pressed('left') || tapIn(8, 150, 40, 20)) { Game.charIdx = (Game.charIdx + n - 1) % n; heroChanged = true; }
      if (Input.pressed('right') || tapIn(128, 150, 40, 20)) { Game.charIdx = (Game.charIdx + 1) % n; heroChanged = true; }
      if (heroChanged) {
        Sound.play('select'); Game.save.char = Game.charIdx; writeSave();
        if (host) Net.pushLobby(); else Net.clientSend({ t: 'hero', hero: Game.charIdx });
      }
      if (host) {
        const maxPh = Math.min(Game.save.done ? PHASES.length - 1 : Game.save.unlocked, PHASES.length - 1);
        if (Input.pressed('up') || tapIn(196, 150, 40, 20)) { Net.lobby.phase = Math.min(maxPh, Net.lobby.phase + 1); Sound.play('select'); Net.pushLobby(); }
        if (Input.pressed('down') || tapIn(340, 150, 40, 20)) { Net.lobby.phase = Math.max(0, Net.lobby.phase - 1); Sound.play('select'); Net.pushLobby(); }
        if ((Input.pressed('confirm') || tapIn(VW - 104, 180, 96, 22)) && Game.st > 0.4) { Sound.play('confirm'); Net.hostStart(); return; }
      }
      if (Input.pressed('back') || tapIn(8, 180, 96, 22)) { Sound.play('select'); Net.leave(); setState('lanmenu'); }
    },
    draw(ctx) {
      const host = Net.role === 'host';
      drawSkyBg(ctx, Game.t, { eye: false });
      prect(ctx, 0, 0, VW, VH, 'rgba(5,3,12,0.75)');
      Font.draw(ctx, 'SALA MULTIJOGADOR', VW / 2, 6, '#ffd040', 2, 'center', '#000');
      if (host) {
        const ips = Net.ips.length ? Net.ips.slice(0, 2).join('  OU  ') : 'SEM REDE';
        Font.draw(ctx, 'IP DA SALA: ' + ips, VW / 2, 26, '#6aff8a', 1, 'center', '#000');
        Font.draw(ctx, 'OS AMIGOS ESCOLHEM "ENTRAR NUMA SALA" E DIGITAM ESSE IP', VW / 2, 37, '#8a80a8', 1, 'center');
      } else Font.draw(ctx, 'CONECTADO! AGUARDANDO O ANFITRIÃO COMEÇAR...', VW / 2, 30, '#40f0ff', 1, 'center', '#000');
      // jogadores na sala
      const pls = Net.lobby.players || [];
      for (let i = 0; i < NET_MAX; i++) {
        const x = 12 + i * 92, y = 50;
        const pl = pls[i];
        orect(ctx, x, y, 84, 88, pl ? '#221c3a' : '#141026', pl && pl.id === Net.myId ? '#ffd040' : '#3a3258');
        if (!pl) { Font.draw(ctx, 'VAGA LIVRE', x + 42, y + 40, '#4a4268', 1, 'center'); continue; }
        const c = CHARACTERS[pl.hero] || CHARACTERS[0];
        drawHeroPortrait(ctx, c, x + 18, y + 4, 48, 0);
        Font.draw(ctx, pl.name, x + 42, y + 58, pl.id === Net.myId ? '#ffd040' : '#ffffff', 1, 'center');
        Font.draw(ctx, c.name + (pl.id === 0 ? ' (ANFITRIÃO)' : ''), x + 42, y + 72, '#8a80a8', 1, 'center');
      }
      // escolher herói
      drawButton(ctx, '<', 8, 150, 40, 20, '#c8c0e0');
      Font.draw(ctx, 'HERÓI: ' + hero().name, 88, 156, '#ffffff', 1, 'center');
      drawButton(ctx, '>', 128, 150, 40, 20, '#c8c0e0');
      const ph = PHASES[Net.lobby.phase] || PHASES[0];
      if (host) {
        drawButton(ctx, '<', 196, 150, 40, 20, '#c8c0e0');
        drawButton(ctx, '>', 340, 150, 40, 20, '#c8c0e0');
      }
      Font.draw(ctx, 'SETOR ' + ph.num, 288, 152, '#ffd040', 1, 'center');
      Font.draw(ctx, ph.name.slice(0, 16), 288, 162, '#8a80a8', 1, 'center');
      drawButton(ctx, '< SAIR', 8, 180, 96, 22, '#ff8aa0');
      if (host) drawButton(ctx, 'COMEÇAR >', VW - 104, 180, 96, 22, '#6aff8a');
      Font.draw(ctx, K(host ? '←→ HERÓI  ↑↓ SETOR  ENTER COMEÇAR' : '←→ ESCOLHER HERÓI   ESC SAIR', ''), VW / 2, 208, '#6a6080', 1, 'center');
    },
  },

  lanend: {
    enter() {
      if (Game.lanEnd === 'clear') { Sound.playMusic('victory'); Sound.play('win'); } else { Sound.stopMusic(); Sound.play('lose'); }
    },
    update() {
      if (Game.st > 4.5 && Net.role) { if (Net.role === 'host') Net.pushLobby(); setState('lanlobby'); }
    },
    draw(ctx) {
      drawWorld(ctx);
      prect(ctx, 0, 0, VW, VH, Game.lanEnd === 'clear' ? 'rgba(0,10,20,0.7)' : 'rgba(30,0,10,0.75)');
      if (Game.lanEnd === 'clear') Font.draw(ctx, 'SETOR LIMPO!', VW / 2, 60, '#6aff8a', 3, 'center', '#000');
      else Font.draw(ctx, 'EQUIPE DELETADA', VW / 2, 60, '#ff2a4d', 3, 'center', '#000');
      Font.draw(ctx, 'ROBÔS DESTRUÍDOS: ' + W.kills + '   TEMPO: ' + formatTime(W.time), VW / 2, 100, '#40f0ff', 1, 'center', '#000');
      Font.draw(ctx, 'VOLTANDO PARA A SALA...', VW / 2, 140, '#c8c0e0', 1, 'center', '#000');
    },
  },

  // ---------- evolução: escolher um atributo depois de passar de fase ----------
  upgrade: {
    enter() {
      const pool = UPGRADES.slice();
      Game.upgOptions = [];
      while (Game.upgOptions.length < 3 && pool.length) Game.upgOptions.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      Game.upgIdx = 0;
    },
    update() {
      const n = Game.upgOptions.length;
      if (Input.pressed('left') || Input.pressed('up')) { Game.upgIdx = (Game.upgIdx + n - 1) % n; Sound.play('select'); }
      if (Input.pressed('right') || Input.pressed('down')) { Game.upgIdx = (Game.upgIdx + 1) % n; Sound.play('select'); }
      let pick = Input.pressed('confirm') && Game.st > 0.5;
      for (let i = 0; i < n; i++) if (Game.st > 0.5 && tapIn(16 + i * 120, 52, 112, 118)) { Game.upgIdx = i; pick = true; }
      if (pick) {
        const u = Game.upgOptions[Game.upgIdx];
        Game.save.upg[u.id] = (Game.save.upg[u.id] || 0) + 1;
        Game.save.upgTaken.push(Game.phaseIdx);
        writeSave();
        Sound.play('win');
        Game.afterUpgrade();
      }
    },
    draw(ctx) {
      drawSkyBg(ctx, Game.t, { eye: false });
      prect(ctx, 0, 0, VW, VH, 'rgba(5,3,12,0.7)');
      Font.draw(ctx, 'EVOLUÇÃO!', VW / 2, 8, '#6aff8a', 3, 'center', '#000');
      Font.draw(ctx, 'ESCOLHA UM ATRIBUTO PARA ' + hero().name + ' EVOLUIR', VW / 2, 36, '#ffffff', 1, 'center', '#000');
      Game.upgOptions.forEach((u, i) => {
        const sel = i === Game.upgIdx, x = 16 + i * 120, y = 52 + (sel ? Math.round(Math.sin(Game.t * 6)) : 0);
        orect(ctx, x, y, 112, 118, sel ? '#2a2248' : '#18142a', sel ? u.col : '#3a3258');
        drawUpgradeIcon(ctx, u.id, x + 56, y + 30, u.col);
        Font.draw(ctx, u.name, x + 56, y + 58, u.col, 1, 'center', '#000');
        Font.wrap(u.desc, 17).forEach((l, k) => Font.draw(ctx, l, x + 56, y + 74 + k * 10, '#c8c0e0', 1, 'center'));
        Font.draw(ctx, 'NÍVEL ' + (Game.save.upg[u.id] || 0) + ' → ' + ((Game.save.upg[u.id] || 0) + 1), x + 56, y + 104, '#8a80a8', 1, 'center');
      });
      Font.draw(ctx, K('←→ ESCOLHER   ENTER CONFIRMAR', 'TOQUE NO ATRIBUTO QUE VOCÊ QUER'), VW / 2, 182, '#8a80a8', 1, 'center');
      Font.draw(ctx, upgradeSummary(), VW / 2, 198, '#6a6080', 1, 'center');
    },
  },

  // ---------- nome para o ranking (teclado na tela) ----------
  name: {
    enter() { Game.nameText = Game.save.lastName || ''; Game.nameCur = { x: 0, y: 0 }; Input.typed = []; },
    update() {
      const rows = NAME_ROWS, c = Game.nameCur;
      const add = (ch) => { if (Game.nameText.length < 10) { Game.nameText += ch; Sound.play('blip'); } };
      const del = () => { Game.nameText = Game.nameText.slice(0, -1); Sound.play('select'); };
      const ok = () => {
        if (!Game.nameText.trim()) { Sound.play('warn'); return; }
        Game.save.lastName = Game.nameText.trim(); writeSave();
        if (Game.nameCb) { const cb = Game.nameCb; Game.nameCb = null; cb(Game.nameText.trim()); }
        else submitRanking(Game.nameText.trim());
      };
      const typed = Input.typed.splice(0);
      for (const t of typed) { if (t === '\b') del(); else if (t === '\n') ok(); else add(t); }
      if (Input.pressed('up')) { c.y = (c.y + rows.length - 1) % rows.length; c.x = Math.min(c.x, rows[c.y].length - 1); Sound.play('select'); }
      if (Input.pressed('down')) { c.y = (c.y + 1) % rows.length; c.x = Math.min(c.x, rows[c.y].length - 1); Sound.play('select'); }
      if (Input.pressed('left')) { c.x = (c.x + rows[c.y].length - 1) % rows[c.y].length; Sound.play('select'); }
      if (Input.pressed('right')) { c.x = (c.x + 1) % rows[c.y].length; Sound.play('select'); }
      const press = (key) => { if (key === 'APAGAR') del(); else if (key === 'OK') ok(); else add(key === 'ESPAÇO' ? ' ' : key); };
      if (Input.pressed('confirm') && !typed.length) press(rows[c.y][c.x]);
      for (const k of nameKeyRects()) if (tapIn(k.x, k.y, k.w, k.h)) { c.x = k.cx; c.y = k.cy; press(k.key); }
    },
    draw(ctx) {
      prect(ctx, 0, 0, VW, VH, '#0c0a18');
      if (Game.nameCb) Font.draw(ctx, 'SEU NOME', VW / 2, 8, '#ffd040', 2, 'center', '#000');
      else Font.draw(ctx, 'VOCÊ ZEROU O JOGO!', VW / 2, 8, '#ffd040', 2, 'center', '#000');
      if (!Game.nameCb) Font.draw(ctx, 'TEMPO: ' + formatTime(Game.save.run.time) + '   HERÓI: ' + hero().name, VW / 2, 30, '#40f0ff', 1, 'center');
      orect(ctx, VW / 2 - 70, 44, 140, 18, '#18142a', '#ffd040');
      Font.draw(ctx, Game.nameText + (Math.floor(Game.t * 3) % 2 ? '_' : ' '), VW / 2, 50, '#ffffff', 1, 'center');
      for (const k of nameKeyRects()) {
        const sel = k.cx === Game.nameCur.x && k.cy === Game.nameCur.y;
        orect(ctx, k.x, k.y, k.w, k.h, sel ? '#ffd040' : '#221c3a', '#3a3258');
        Font.draw(ctx, k.key, k.x + k.w / 2, k.y + Math.floor(k.h / 2) - 3, sel ? '#14101c' : '#ffffff', 1, 'center');
      }
      Font.draw(ctx, K('DIGITE SEU NOME OU USE AS SETAS + ENTER', 'TOQUE NAS LETRAS E DEPOIS EM OK'), VW / 2, 204, '#8a80a8', 1, 'center');
      // aviso de privacidade: o nome vai para o ranking público
      if (!Game.nameCb && Ranking.online()) Font.draw(ctx, 'O NOME E O TEMPO APARECEM NO RANKING ONLINE. USE UM APELIDO!', VW / 2, 196, '#6a6080', 1, 'center');
    },
  },

  // ---------- ranking ----------
  ranking: {
    enter() {
      Game.rankLocal = Ranking.local();
      Game.rankOnline = null; Game.rankStatus = Ranking.online() ? 'carregando' : 'local';
      if (Ranking.online()) Ranking.top().then((l) => { Game.rankOnline = l; Game.rankStatus = l ? 'online' : 'erro'; });
    },
    update() {
      if ((Input.pressed('confirm') || Input.pressed('back') || anyTap()) && Game.st > 0.4) {
        Sound.play('select');
        const next = Game.rankNext; Game.rankNext = null;
        if (next) next(); else setState('title');
      }
    },
    draw(ctx) {
      drawSkyBg(ctx, Game.t, { eye: false });
      prect(ctx, 0, 0, VW, VH, 'rgba(5,3,12,0.75)');
      Font.draw(ctx, 'RANKING', VW / 2, 6, '#ffd040', 3, 'center', '#000');
      const online = Game.rankStatus === 'online';
      const sub = online ? 'ONLINE - QUEM ZEROU MAIS RÁPIDO' : Game.rankStatus === 'carregando' ? 'CARREGANDO RANKING ONLINE...' : Game.rankStatus === 'erro' ? 'SEM INTERNET - MOSTRANDO RANKING DESTE APARELHO' : 'QUEM ZEROU MAIS RÁPIDO NESTE APARELHO';
      Font.draw(ctx, sub, VW / 2, 32, '#c8c0e0', 1, 'center', '#000');
      const list = online ? Game.rankOnline : Game.rankLocal;
      if (!list || !list.length) Font.draw(ctx, 'NINGUÉM ZEROU AINDA. SEJA O PRIMEIRO!', VW / 2, 100, '#8a80a8', 1, 'center');
      else {
        Font.draw(ctx, '#   NOME        HERÓI      TEMPO   ROBÔS', 40, 48, '#6a6080');
        (list || []).slice(0, 10).forEach((r, i) => {
          const mine = Game.lastEntry && r.nome === Game.lastEntry.nome && Math.round(r.tempo) === Math.round(Game.lastEntry.tempo);
          const col = mine ? '#6aff8a' : i === 0 ? '#ffd040' : '#ffffff';
          const y = 62 + i * 12;
          Font.draw(ctx, String(i + 1).padEnd(4) + String(r.nome || '').slice(0, 10).padEnd(12) + String(r.heroi || '').slice(0, 10).padEnd(11) + formatTime(r.tempo).padStart(5) + String(r.robos || 0).padStart(8), 40, y, col);
        });
      }
      Font.draw(ctx, K('ENTER PARA CONTINUAR', 'TOQUE PARA CONTINUAR'), VW / 2, 202, '#8a80a8', 1, 'center');
    },
  },

  clear: {
    enter() {
      const run = Game.save.run;
      if (run) { run.kills += W.kills; if (Game.phaseIdx === run.next) run.next++; }
      const next = Game.phaseIdx + 1;
      if (next < PHASES.length) Game.save.unlocked = Math.max(Game.save.unlocked, next);
      else Game.save.done = true;
      writeSave();
      Sound.playMusic('victory');
    },
    update() {
      if ((Input.pressed('confirm') || anyTap()) && Game.st > 0.8) {
        Sound.play('confirm');
        const ph = PHASES[Game.phaseIdx];
        const next = Game.phaseIdx + 1;
        if (next < PHASES.length) {
          const outro = () => startStory(ph.outro, () => { Game.phaseIdx = next; setState('select'); }, 'title');
          // evolução: uma vez por setor vencido
          if (!Game.save.upgTaken.includes(Game.phaseIdx)) { Game.afterUpgrade = outro; setState('upgrade'); }
          else outro();
        } else {
          startStory(STORY_ENDING, () => finishRun(), 'victory');
        }
      }
    },
    draw(ctx) {
      drawWorld(ctx);
      prect(ctx, 0, 0, VW, VH, 'rgba(0,10,20,0.7)');
      Font.draw(ctx, 'SETOR LIMPO!', VW / 2, 36, '#6aff8a', 3, 'center', '#000');
      Font.draw(ctx, W.phase.name, VW / 2, 66, '#ffffff', 1, 'center', '#000');
      const m = Math.floor(W.time / 60), s = Math.floor(W.time % 60);
      Font.draw(ctx, 'TEMPO: ' + m + ':' + String(s).padStart(2, '0'), VW / 2, 92, '#40f0ff', 1, 'center', '#000');
      Font.draw(ctx, 'ROBÔS DESTRUÍDOS: ' + W.kills, VW / 2, 105, '#40f0ff', 1, 'center', '#000');
      Font.draw(ctx, W.phase.item.plural + ': ' + W.phase.need + '/' + W.phase.need, VW / 2, 118, '#ffd040', 1, 'center', '#000');
      Font.draw(ctx, 'VIDA RESTANTE: ' + Math.ceil(W.player.hp) + '/' + W.player.maxhp, VW / 2, 131, '#ff8aa0', 1, 'center', '#000');
      if (Game.st > 0.8 && Math.floor(Game.t * 2) % 2) Font.draw(ctx, K('PRESSIONE ENTER', 'TOQUE PARA CONTINUAR'), VW / 2, 170, '#ffd040', 1, 'center', '#000');
    },
  },
};

// ---------------- LOOP ----------------
function update(dt) {
  Game.t += dt; Game.st += dt;
  if (Input.pressed('mute')) Sound.toggleMute();
  STATES[Game.state].update(dt);
}
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  STATES[Game.state].draw(ctx);
  if (Sound.muted && Game.state !== 'boot') Font.draw(ctx, K('SOM OFF (M)', 'SOM OFF'), VW - 4, VH - 10, '#6a6080', 1, 'right');
  if (Touch.active && window.innerHeight > window.innerWidth * 1.1) {
    prect(ctx, 0, 0, VW, VH, 'rgba(5,3,12,0.92)');
    Font.draw(ctx, 'GIRE O CELULAR', VW / 2, 90, '#ffd040', 2, 'center');
    Font.draw(ctx, 'O JOGO FUNCIONA COM A TELA DEITADA', VW / 2, 116, '#c8c0e0', 1, 'center');
  }
  sctx.imageSmoothingEnabled = false;
  sctx.drawImage(buf, 0, 0, screenCv.width, screenCv.height);
  // foto dos créditos desenhada em alta resolução (sem pixelar), por cima da tela
  if (Game.state === 'credits' && CustomArt.credito) {
    const k = screenCv.width / VW;
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(CustomArt.credito, CREDIT_PHOTO.x * k, CREDIT_PHOTO.y * k, CREDIT_PHOTO.s * k, CREDIT_PHOTO.s * k);
    sctx.imageSmoothingEnabled = false;
  }
}

let last = performance.now(), acc = 0;
const STEP = 1 / 60;
function frame(now) {
  let dt = (now - last) / 1000; last = now;
  if (dt > 0.25) dt = 0.25;
  acc += dt;
  let n = 0;
  while (acc >= STEP && n < 5) { Input.update(); update(STEP); acc -= STEP; n++; }
  if (n === 5) acc = 0;
  try { render(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

// ---------------- sair / ir para o fundo ----------------
function appPause() {
  Sound.suspend();
  if (Game.state === 'play' && !Game.paused && W.deathT < 0 && W.clearT < 0) { Game.paused = true; Game.pauseIdx = 0; Touch.releaseAll(); }
}
function appResume() { Sound.resume(); }
window.__appPause = appPause;
window.__appResume = appResume;
document.addEventListener('visibilitychange', () => (document.hidden ? appPause() : appResume()));
window.addEventListener('pagehide', appPause);
function quitGame() {
  Sound.stopMusic(); Sound.suspend();
  if (CAP_APP) CAP_APP.exitApp(); else window.close();
}
if (CAP_APP) {
  CAP_APP.addListener('pause', appPause);
  CAP_APP.addListener('resume', appResume);
  // botão "voltar" do Android: pausa no jogo, volta nos menus, fecha no título
  CAP_APP.addListener('backButton', () => {
    if (Game.state === 'play') { Game.paused = !Game.paused; Touch.releaseAll(); }
    else if (Game.state === 'title') quitGame();
    else Input.backTap = true;
  });
}

// ---------------- multijogador ----------------
function pauseItems() {
  const som = 'SOM: ' + (Sound.muted ? 'DESLIGADO' : 'LIGADO');
  return W.mp ? ['CONTINUAR', som, 'SAIR DA SALA'] : ['CONTINUAR', 'REINICIAR SETOR', som, 'MENU PRINCIPAL'];
}
// anfitrião: fim da fase no multijogador
function endMP(kind) {
  if (kind === 'clear') {
    const next = Game.phaseIdx + 1;
    if (next < PHASES.length) Game.save.unlocked = Math.max(Game.save.unlocked, next); else Game.save.done = true;
    writeSave();
    Net.lobby.phase = Math.min(next, PHASES.length - 1);
  }
  Net.hostEnd(kind);
  Game.lanEnd = kind;
  setState('lanend');
}
const IP_ROWS = [['1', '2', '3', '4'], ['5', '6', '7', '8'], ['9', '0', '.', 'APAGAR'], ['VOLTAR', 'ENTRAR']];
function ipKeyRects() {
  const out = [];
  IP_ROWS.forEach((row, cy) => row.forEach((key, cx) => {
    if (cy === 3) out.push({ key, x: cx === 0 ? 112 : 198, y: 70 + cy * 28, w: 74, h: 22, cx, cy });
    else out.push({ key, x: 112 + cx * 41 + (key === 'APAGAR' ? 0 : 0), y: 70 + cy * 28, w: key === 'APAGAR' ? 54 : 36, h: 22, cx, cy });
  }));
  return out;
}

// ---------------- evolução e ranking ----------------
const NAME_ROWS = [
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
  ['K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'],
  ['U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3'],
  ['4', '5', '6', '7', '8', '9', '.', '-', '!', 'ESPAÇO'],
  ['APAGAR', 'OK'],
];
function nameKeyRects() {
  const out = [];
  NAME_ROWS.forEach((row, cy) => {
    if (cy === 4) {
      out.push({ key: 'APAGAR', x: 92, y: 172, w: 90, h: 20, cx: 0, cy });
      out.push({ key: 'OK', x: 202, y: 172, w: 90, h: 20, cx: 1, cy });
    } else row.forEach((key, cx) => {
      const w = key === 'ESPAÇO' ? 50 : 22;
      out.push({ key, x: 62 + cx * 26, y: 70 + cy * 24, w, h: 20, cx, cy });
    });
  });
  return out;
}
function upgradeSummary() {
  const u = Game.save.upg || {};
  const parts = UPGRADES.filter((x) => u[x.id]).map((x) => x.name + ' ' + u[x.id]);
  return parts.length ? 'EVOLUÇÕES: ' + parts.join(' | ') : 'NENHUMA EVOLUÇÃO AINDA';
}
function drawUpgradeIcon(ctx, id, x, y, col) {
  const icons = { vida: '♥', vel: '→', ritmo: '>>', esp: '★', def: '#', dano: '' };
  if (id === 'dano') {
    ctx.save(); ctx.translate(x - 14, y); ctx.scale(2, 2); drawWeaponLocal(ctx, hero().weapon, { atkT: 0 }); ctx.restore();
  } else if (id === 'def') {
    for (let i = 0; i < 12; i++) prect(ctx, x - 11 + Math.floor(i / 2), y - 12 + i * 2, 22 - i, 2, col);
    prect(ctx, x - 1, y - 10, 2, 16, '#14101c');
  } else Font.draw(ctx, icons[id], x, y - 9, col, 3, 'center', '#000');
}
// fim do jogo: grava no ranking (se a corrida valeu) e mostra os créditos
function finishRun() {
  Game.endMode = true;
  const run = Game.save.run;
  if (run && run.valid && run.next >= PHASES.length && !run.done) setState('name');
  else setState('credits');
}
function submitRanking(nome) {
  const run = Game.save.run;
  nome = Ranking.limparNome(nome);
  const entry = { nome, heroi: hero().name, tempo: Math.round(run.time), robos: run.kills, final: Game.endingKind || '', data: Date.now() };
  run.done = true; writeSave();
  Ranking.saveLocal(entry);
  Ranking.send(entry);
  Game.lastEntry = entry;
  Game.rankNext = () => setState('credits');
  setState('ranking');
}

function boot() {
  resize();
  buildSprites();
  buildSkyline();
  buildVignette();
  loadCustomArt();
  Input.init();
  Touch.init(screenCv);
  requestAnimationFrame(frame);
}
boot();
