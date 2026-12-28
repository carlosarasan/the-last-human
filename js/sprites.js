// =====================================================
// Pixel art gerada por código (heróis, robôs, itens, chefes)
// =====================================================
const SPR = { chars: {}, enemies: {}, items: {} };
const CustomArt = {}; // imagens que o usuário colocar em assets/personagens/

const BODY_ROWS = [
  '....OCCCCCCO....',
  '...OCCCCCCCCO...',
  '...OScCCCCcSO...',
  '....OCCCCCCO....',
];
const LEG_FRAMES = [
  ['....OPPPPPPO....', '....OPPOOPPO....', '....OBBOOBBO....', '.....OO..OO.....'],
  ['....OPPPPPPO....', '...OPPO..OPPO...', '...OBBO..OBBO...', '....OO....OO....'],
  ['....OPPPPPPO....', '.....OPPPPO.....', '.....OBBBBO.....', '......OOOO......'],
];
const BASE_PAL = { O: '#14101c', E: '#14101c', W: '#ffffff' };

function buildSprites() {
  for (const c of CHARACTERS) {
    const pal = Object.assign({}, BASE_PAL, c.pal);
    SPR.chars[c.id] = [0, 1, 2].map((f) =>
      bake(16, 16, (x) => drawMap(x, c.head.concat(c.body || BODY_ROWS, c.legs ? c.legs[f] : LEG_FRAMES[f]), pal)));
  }
  SPR.enemies.roller = [0, 1].map((f) => bake(16, 16, (x) => drawRoller(x, f)));
  SPR.enemies.drone = [0, 1].map((f) => bake(16, 16, (x) => drawDrone(x, f)));
  SPR.enemies.walker = [0, 1].map((f) => bake(16, 16, (x) => drawWalker(x, f)));
  SPR.enemies.turret = [0, 1].map((f) => bake(16, 16, (x) => drawTurret(x, f)));
  SPR.enemies.spider = [0, 1].map((f) => bake(12, 12, (x) => drawSpiderling(x, f)));
  SPR.enemies.popup = [0, 1].map((f) => bake(22, 16, (x) => drawPopup(x, f)));
  SPR.enemies.lamp = [0, 1, 2, 3].map((f) => bake(14, 18, (x) => drawLamp(x, f)));
  SPR.enemies.node = [0, 1].map((f) => bake(18, 20, (x) => drawNode(x, f)));
  SPR.items.fuse = bake(12, 12, drawFuse);
  SPR.enemies.bomber = [0, 1].map((f) => bake(16, 18, (x) => drawBomber(x, f)));
  SPR.enemies.camera = [0, 1].map((f) => bake(16, 18, (x) => drawSecCam(x, f)));
  SPR.items.packet = bake(12, 12, drawPacket);
  SPR.items.glasses = bake(12, 12, drawGlassesItem);
  SPR.items.battery = bake(12, 12, drawBattery);
  SPR.items.chip = bake(12, 12, drawChip);
  SPR.items.seed = bake(12, 12, drawSeed);
  SPR.items.key = bake(12, 12, drawKey);
  SPR.items.health = bake(12, 12, drawHealth);
}

// Tenta carregar arte personalizada (assets/personagens/<id>.png)
function loadCustomArt() {
  const cr = new Image();
  cr.onload = () => { CustomArt.credito = cr; };
  cr.onerror = () => {};
  cr.src = 'assets/creditos/carlos-daniel.jpg';
  for (const c of CHARACTERS) {
    const img = new Image();
    img.onload = () => { CustomArt[c.id] = img; };
    img.onerror = () => {};
    img.src = 'assets/personagens/' + c.id + '.png';
    const por = new Image();
    por.onload = () => { CustomArt[c.id + '_retrato'] = por; };
    por.onerror = () => {};
    por.src = 'assets/personagens/' + c.id + '_retrato.png';
  }
}

// Desenha o retrato de um herói (arte personalizada se existir)
function drawHeroPortrait(ctx, ch, x, y, size, frame = 0) {
  const por = CustomArt[ch.id + '_retrato'];
  if (por) { ctx.drawImage(por, x, y, size, size); return; }
  const art = CustomArt[ch.id];
  if (art) {
    const fs = art.height;
    ctx.drawImage(art, 0, 0, fs, fs, x, y, size, size);
    return;
  }
  ctx.drawImage(SPR.chars[ch.id][frame].img, x, y, size, size);
}

// Desenha o corpo inteiro (sprite andando), ignorando o retrato
function drawHeroBody(ctx, ch, x, y, size, frame = 0) {
  const art = CustomArt[ch.id];
  if (art) {
    const fs = art.height, n = Math.max(1, Math.floor(art.width / fs));
    ctx.drawImage(art, Math.min(frame, n - 1) * fs, 0, fs, fs, x, y, size, size);
    return;
  }
  ctx.drawImage(SPR.chars[ch.id][frame].img, x, y, size, size);
}

// ---------------- ROBÔS ----------------
function drawRoller(x, f) {
  pellipse(x, 8, 10, 7, 5, '#14101c');
  pellipse(x, 8, 9, 7, 5, '#14101c');
  pellipse(x, 8, 10, 6, 4, '#4f5563');
  pellipse(x, 8, 8, 6, 4, '#8d93a3');
  pellipse(x, 8, 7, 4, 2, '#b5bac6');
  prect(x, 5, 8, 2, 2, f ? '#ff7070' : '#ff2a2a');
  prect(x, 9, 8, 2, 2, f ? '#ff7070' : '#ff2a2a');
  prect(x, 4, 6, 2, 1, '#14101c'); prect(x, 6, 7, 1, 1, '#14101c');
  prect(x, 10, 6, 2, 1, '#14101c'); prect(x, 9, 7, 1, 1, '#14101c');
  prect(x, 5, 11, 6, 1, '#14101c');
  prect(x, f ? 1 : 13, 12, 2, 1, '#d8d8d8');
  prect(x, f ? 13 : 1, 13, 2, 1, '#d8d8d8');
}
function drawDrone(x, f) {
  pline(x, 3, 6, 13, 6, '#14101c');
  if (f) { prect(x, 0, 5, 6, 1, '#cfd6e4'); prect(x, 10, 5, 6, 1, '#cfd6e4'); }
  else { prect(x, 2, 4, 2, 3, '#cfd6e4'); prect(x, 12, 4, 2, 3, '#cfd6e4'); }
  prect(x, 8, 2, 1, 3, '#14101c'); prect(x, 8, 1, 1, 1, f ? '#ff3030' : '#ffb000');
  pc(x, 8, 9, 4, '#14101c');
  pc(x, 8, 9, 3, '#4b5263');
  prect(x, 6, 7, 4, 1, '#7e88a0');
  pc(x, 8, 9, 1, '#ff3030');
  prect(x, 8, 8, 1, 1, '#ffc0c0');
}
function drawWalker(x, f) {
  if (f) { orect(x, 4, 12, 2, 3, '#3a3f4c'); orect(x, 10, 12, 2, 2, '#3a3f4c'); }
  else { orect(x, 5, 12, 2, 3, '#3a3f4c'); orect(x, 9, 12, 2, 3, '#3a3f4c'); }
  orect(x, 2, 7, 1, 4, '#6f7789'); orect(x, 13, 7, 1, 4, '#6f7789');
  orect(x, 4, 6, 8, 6, '#8a92a4');
  prect(x, 4, 6, 8, 1, '#b3bacb');
  prect(x, 6, 8, 4, 2, '#5a6275');
  prect(x, 7, 8, 2, 1, f ? '#ffcc33' : '#ff8833');
  orect(x, 5, 1, 6, 4, '#9aa2b4');
  prect(x, 5, 1, 6, 1, '#c3c9d6');
  prect(x, 6, 3, 4, 1, '#ff2a2a');
  prect(x, f ? 8 : 7, 3, 1, 1, '#ffd0d0');
}
function drawTurret(x, f) {
  orect(x, 2, 9, 12, 5, '#565c6a');
  prect(x, 2, 9, 12, 1, '#7a8191');
  prect(x, 4, 12, 2, 1, '#ffcc33'); prect(x, 10, 12, 2, 1, '#ffcc33');
  pc(x, 8, 8, 5, '#14101c');
  pc(x, 8, 8, 4, '#7d8595');
  prect(x, 6, 5, 4, 1, '#a9b0bf');
  prect(x, 7, 7, 2, 2, f ? '#ff7070' : '#ff2a2a');
}
function drawSpiderling(x, f) {
  const k = f ? 1 : 0;
  pline(x, 4, 5, 0, 2 + k, '#14101c'); pline(x, 4, 7, 0, 9 - k, '#14101c');
  pline(x, 7, 5, 11, 2 + (1 - k), '#14101c'); pline(x, 7, 7, 11, 9 - (1 - k), '#14101c');
  pline(x, 4, 6, 0, 6, '#14101c'); pline(x, 7, 6, 11, 6, '#14101c');
  pc(x, 6, 6, 3, '#14101c');
  pc(x, 6, 6, 2, '#4a3660');
  prect(x, 5, 5, 1, 1, '#3fff8a'); prect(x, 7, 5, 1, 1, '#3fff8a');
}
function drawPopup(x, f) {
  orect(x, 1, 1, 20, 13, '#d8dce6');
  prect(x, 1, 1, 20, 3, '#2f5bd6');
  prect(x, 17, 1, 4, 3, '#e04040');
  prect(x, 18, 2, 2, 1, '#fff');
  prect(x, 2, 2, 6, 1, '#a8c0ff');
  prect(x, 4, 6, 1, 3, '#e0a020'); prect(x, 4, 10, 1, 1, '#e0a020');
  prect(x, 7, 6, 11, 1, '#555a66'); prect(x, 7, 8, 8, 1, '#555a66');
  orect(x, 10, 11, 8, 2, f ? '#3fd06a' : '#2fa050');
}

function drawLamp(x, f) {
  // lâmpada inteligente: muda de cor (modo festa)
  const col = LIGHT_COLS[f];
  pc(x, 7, 6, 6, '#14101c');
  pc(x, 7, 6, 5, col);
  pc(x, 6, 5, 2, '#ffffff');
  prect(x, 5, 6, 1, 3, '#14101c'); prect(x, 8, 6, 1, 3, '#14101c'); // olhinhos
  orect(x, 4, 12, 6, 2, '#c0c6d0');
  prect(x, 4, 13, 6, 1, '#8a8f9c');
  orect(x, 5, 15, 4, 1, '#8a8f9c');
  prect(x, 11, 1, 1, 1, '#40f0ff'); prect(x, 12, 0, 1, 1, '#40f0ff'); // wi-fi
}
function drawNode(x, f) {
  // nó de dados: servidor que alimenta o escudo da M.A.E.
  orect(x, 3, 3, 12, 15, '#232838');
  prect(x, 3, 3, 12, 1, '#3a4258');
  for (let i = 0; i < 4; i++) {
    prect(x, 4, 6 + i * 3, 10, 1, '#151926');
    prect(x, 5 + ((i + f) % 3) * 3, 6 + i * 3, 2, 1, i % 2 ? '#3fff8a' : '#ff3a5a');
  }
  pc(x, 9, 3, 3, '#14101c'); pc(x, 9, 3, 2, f ? '#40f0ff' : '#a0ffff');
}

function drawBomber(x, f) {
  // drone bombardeiro: carrega uma caixa-bomba
  pline(x, 2, 5, 14, 5, '#14101c');
  if (f) { prect(x, 0, 4, 5, 1, '#cfd6e4'); prect(x, 11, 4, 5, 1, '#cfd6e4'); }
  else { prect(x, 2, 2, 1, 4, '#cfd6e4'); prect(x, 13, 2, 1, 4, '#cfd6e4'); }
  pc(x, 8, 7, 4, '#14101c'); pc(x, 8, 7, 3, '#7a4a2a');
  prect(x, 6, 5, 4, 1, '#a06a3a');
  prect(x, 7, 7, 2, 1, f ? '#ff3030' : '#ffb000');
  pline(x, 6, 10, 6, 12, '#14101c'); pline(x, 10, 10, 10, 12, '#14101c');
  orect(x, 5, 12, 6, 4, '#3a3a44');
  prect(x, 7, 13, 2, 2, '#ff8a20');
}
function drawSecCam(x, f) {
  // câmera de segurança num poste
  orect(x, 7, 8, 2, 8, '#6a7080');
  orect(x, 4, 16, 8, 1, '#4a4f5a');
  orect(x, 2, 2, 11, 6, '#e8e8ee');
  prect(x, 2, 2, 11, 1, '#ffffff');
  prect(x, 2, 7, 11, 1, '#b0b0bc');
  pc(x, 12, 5, 2, '#14101c');
  prect(x, 12, 5, 1, 1, '#2a6aff');
  prect(x, 4, 3, 1, 1, f ? '#ff2a4d' : '#5a1020');
}

// ---------------- ITENS ----------------
function drawPacket(x) {
  orect(x, 2, 3, 8, 7, '#b07a40');
  prect(x, 2, 3, 8, 2, '#d09a58');
  prect(x, 5, 3, 2, 7, '#d8c07a');
  for (let a = -0.8; a <= 0.8; a += 0.4) prect(x, 6 + Math.sin(a) * 3, 2 - Math.cos(a) * 2, 1, 1, '#40f0ff');
}
function drawGlassesItem(x) {
  orect(x, 1, 4, 4, 3, '#ff7ad9'); orect(x, 7, 4, 4, 3, '#ff7ad9');
  prect(x, 5, 5, 2, 1, '#14101c');
  prect(x, 2, 4, 1, 1, '#ffffff'); prect(x, 8, 4, 1, 1, '#ffffff');
  prect(x, 0, 5, 1, 1, '#14101c'); prect(x, 11, 5, 1, 1, '#14101c');
}
function drawFuse(x) {
  prect(x, 2, 3, 8, 2, '#c0c6d0'); prect(x, 2, 8, 8, 2, '#c0c6d0');
  orect(x, 3, 5, 6, 3, '#bfe9ff');
  pline(x, 3, 7, 5, 5, '#ff8a20'); pline(x, 5, 5, 7, 7, '#ff8a20'); prect(x, 8, 6, 1, 1, '#ff8a20');
  prect(x, 5, 1, 2, 2, '#8a8f9c'); prect(x, 5, 10, 2, 2, '#8a8f9c');
}
function drawBattery(x) {
  prect(x, 5, 1, 2, 1, '#c0c6d0');
  orect(x, 3, 2, 6, 9, '#2fbf5a');
  prect(x, 3, 2, 6, 2, '#8affa8');
  prect(x, 4, 4, 1, 6, '#6fe890');
  prect(x, 5, 6, 3, 1, '#eafff0'); prect(x, 6, 5, 1, 3, '#eafff0');
}
function drawChip(x) {
  for (const i of [3, 5, 7]) {
    prect(x, i, 0, 1, 2, '#c0c6d0'); prect(x, i, 10, 1, 2, '#c0c6d0');
    prect(x, 0, i, 2, 1, '#c0c6d0'); prect(x, 10, i, 2, 1, '#c0c6d0');
  }
  orect(x, 2, 2, 8, 8, '#2a4fa6');
  prect(x, 4, 4, 4, 4, '#7fd0ff');
  prect(x, 5, 5, 2, 2, '#e8f8ff');
}
function drawSeed(x) {
  prect(x, 6, 1, 1, 3, '#3fae3a'); prect(x, 7, 1, 2, 1, '#5fd04a'); prect(x, 4, 2, 2, 1, '#5fd04a');
  pellipse(x, 6, 7, 3, 4, '#14101c');
  pellipse(x, 6, 7, 2, 3, '#7cff5a');
  prect(x, 5, 5, 1, 2, '#eaffd0');
}
function drawKey(x) {
  pc(x, 3, 6, 3, '#14101c');
  pc(x, 3, 6, 2, '#ffd23f');
  prect(x, 3, 6, 1, 1, '#14101c');
  orect(x, 6, 5, 5, 2, '#ffd23f');
  prect(x, 8, 7, 1, 2, '#ffd23f'); prect(x, 10, 7, 1, 3, '#ffd23f');
  prect(x, 2, 4, 1, 1, '#fff8c0');
}
function drawHealth(x) {
  prect(x, 4, 1, 4, 1, '#888');
  orect(x, 1, 3, 10, 8, '#f2f2f2');
  prect(x, 5, 4, 2, 6, '#e83a3a');
  prect(x, 3, 6, 6, 2, '#e83a3a');
}

// ---------------- ARMAS (desenhadas girando na mão) ----------------
function drawWeaponLocal(ctx, weapon, p) {
  const t = p.atkT > 0 ? 1 - p.atkT / 0.18 : 0;
  switch (weapon) {
    case 'bow': {
      ctx.fillStyle = '#8a5a2b';
      for (let i = -6; i <= 6; i++) ctx.fillRect(Math.round(3 - (i * i) / 14), i, 1, 1);
      ctx.fillStyle = '#e8e0d0';
      const pull = p.atkT > 0 ? Math.round(3 * (1 - t)) : 0;
      for (let i = -5; i <= 5; i++) {
        const sx = -pull * (1 - Math.abs(i) / 5);
        ctx.fillRect(Math.round(sx), i, 1, 1);
      }
      if (p.atkT > 0.08) { ctx.fillStyle = '#c8a060'; ctx.fillRect(-pull, 0, 9, 1); ctx.fillStyle = '#fff'; ctx.fillRect(8 - pull, 0, 2, 1); }
      break;
    }
    case 'sword':
      prect(ctx, -2, -1, 3, 2, '#6b3f1f');
      prect(ctx, 1, -3, 1, 6, '#e0b53a');
      prect(ctx, 2, -1, 11, 2, '#d8e0ea');
      prect(ctx, 2, -1, 11, 1, '#ffffff');
      prect(ctx, 13, 0, 1, 1, '#d8e0ea');
      break;
    case 'spear': {
      const ext = p.atkT > 0 ? Math.round(Math.sin(t * Math.PI) * 8) : 0;
      prect(ctx, -6 + ext, 0, 20, 1, '#8a5a2b');
      prect(ctx, 14 + ext, -1, 3, 3, '#cfd6e0');
      prect(ctx, 17 + ext, 0, 2, 1, '#ffffff');
      prect(ctx, 12 + ext, -1, 1, 3, '#e0b53a');
      break;
    }
    case 'pan':
      prect(ctx, 0, -1, 7, 2, '#2a2a2a');
      pc(ctx, 11, 0, 4, '#14101c');
      pc(ctx, 11, 0, 3, '#4a4a4a');
      pc(ctx, 11, 0, 2, '#2c2c2c');
      prect(ctx, 9, -2, 1, 1, '#8a8a8a');
      break;
    case 'lasso':
      // laço enrolado na mão (quando atacando, a corda é desenhada como efeito)
      prect(ctx, 0, -1, 3, 2, '#6b3f1f');
      if (p.atkT > 0 || (p.special && p.special.kind === 'lassoSpin')) break;
      pring(ctx, 6, 0, 4, '#c8a060');
      pring(ctx, 6, 0, 3, '#8a6030');
      prect(ctx, 2, 0, 2, 1, '#c8a060');
      break;
    case 'emp':
      prect(ctx, 1, 1, 2, 4, '#1b1b26');
      prect(ctx, 0, -2, 8, 4, '#2b2b3d');
      prect(ctx, 0, -2, 8, 1, '#4a4a66');
      prect(ctx, 8, -1, 4, 2, '#8890a0');
      prect(ctx, 11, -1, 1, 2, p.atkT > 0 ? '#ffffff' : '#40f0ff');
      prect(ctx, 3, -1, 2, 1, '#40f0ff');
      break;
  }
}

// ---------------- CHEFÕES (desenhados ao vivo num canvas 128x128) ----------------
const [bossCv, bossCtx] = makeCanvas(128, 128);
const [bossFlashCv, bossFlashCtx] = makeCanvas(128, 128);

function drawBossSprite(b) {
  const x = bossCtx;
  x.clearRect(0, 0, 128, 128);
  BOSS_DRAW[b.kind](x, b);
  if (b.flash > 0) {
    bossFlashCtx.clearRect(0, 0, 128, 128);
    bossFlashCtx.globalCompositeOperation = 'source-over';
    bossFlashCtx.drawImage(bossCv, 0, 0);
    bossFlashCtx.globalCompositeOperation = 'source-in';
    bossFlashCtx.fillStyle = '#ffffff';
    bossFlashCtx.fillRect(0, 0, 128, 128);
    bossFlashCtx.globalCompositeOperation = 'source-over';
    return bossFlashCv;
  }
  return bossCv;
}

const BOSS_DRAW = {
  dronex(x, b) {
    const en = b.hp < b.maxhp * 0.5;
    for (const [dx, dy] of [[-24, -14], [24, -14], [-24, 14], [24, 14]]) {
      pline(x, 64, 64, 64 + dx, 64 + dy, '#14101c', 4);
      pline(x, 64, 64, 64 + dx, 64 + dy, '#5a5f6c', 2);
      if (Math.floor(b.anim * 30 + dx) % 2) prect(x, 64 + dx - 10, 64 + dy - 1, 20, 2, '#cfd6e4');
      else prect(x, 64 + dx - 1, 64 + dy - 7, 2, 14, '#cfd6e4');
      pc(x, 64 + dx, 64 + dy, 3, '#14101c'); pc(x, 64 + dx, 64 + dy, 2, en ? '#ff3030' : '#8a8f9c');
    }
    orect(x, 46, 52, 36, 22, en ? '#4c3a3a' : '#3a3f4c');
    prect(x, 46, 52, 36, 3, '#5a6070');
    Font.draw(x, 'DRONEX', 64, 59, '#ffd040', 1, 'center');
    prect(x, 54, 68, 20, 3, '#14101c');
    prect(x, 61 + Math.round(Math.sin(b.anim * 3) * 6), 68, 6, 3, '#ff2a2a');
    pline(x, 57, 74, 54, 81, '#14101c', 2); pline(x, 71, 74, 74, 81, '#14101c', 2);
    orect(x, 54, 81, 20, 12, '#b07a40');
    prect(x, 54, 81, 20, 3, '#d09a58'); prect(x, 62, 81, 4, 12, '#d8c07a');
  },
  eye360(x, b) {
    const en = b.hp < b.maxhp * 0.5;
    orect(x, 58, 28, 12, 16, '#6a7080'); prect(x, 58, 28, 12, 2, '#9aa0ae');
    pc(x, 64, 62, 24, '#14101c'); pc(x, 64, 62, 23, en ? '#d8c0c4' : '#e8e8ee');
    pellipse(x, 64, 52, 20, 7, '#ffffff');
    pc(x, 64, 66, 17, '#14101c'); pc(x, 64, 66, 16, '#1a1c28');
    const la = b.look || 0, lx = 64 + Math.cos(la) * 6, ly = 66 + Math.sin(la) * 5;
    pc(x, lx, ly, 9, '#3a3f55'); pc(x, lx, ly, 7, '#0a0a14');
    pc(x, lx, ly, 4, (b.lock || 0) > 0.15 ? '#ff2a4d' : '#2a6aff');
    prect(x, lx - 4, ly - 5, 2, 2, '#ffffff');
    if (Math.floor(b.anim * 2) % 2) pc(x, 44, 44, 2, '#ff2a4d');
    Font.draw(x, 'REC', 50, 41, '#ff2a4d');
    if (en) { pline(x, 48, 56, 54, 62, '#8a5060'); pline(x, 80, 58, 74, 66, '#8a5060'); }
  },
  luzia(x, b) {
    const en = b.hp < b.maxhp * 0.5;
    const col = b.state === 'blackout' ? '#5a5a70' : LIGHT_COLS[(b.colIdx || 0) % 4];
    // brilho
    x.globalAlpha = 0.25 + Math.sin(b.anim * 6) * 0.08;
    pc(x, 64, 56, 28, col);
    x.globalAlpha = 1;
    // vidro
    pc(x, 64, 56, 21, '#14101c');
    pc(x, 64, 56, 20, col);
    pc(x, 58, 48, 6, '#ffffff');
    // filamento
    pline(x, 56, 64, 60, 58, '#ff8a20', 2); pline(x, 60, 58, 64, 64, '#ff8a20', 2);
    pline(x, 64, 64, 68, 58, '#ff8a20', 2); pline(x, 68, 58, 72, 64, '#ff8a20', 2);
    // rosto
    prect(x, 55, 50, 5, 4, '#14101c'); prect(x, 68, 50, 5, 4, '#14101c');
    prect(x, 56, 51, 2, 2, en ? '#ff2a4d' : '#ffffff'); prect(x, 69, 51, 2, 2, en ? '#ff2a4d' : '#ffffff');
    pline(x, 54, 47, 60, 49, '#14101c', 2); pline(x, 74, 47, 68, 49, '#14101c', 2);
    // rosca
    orect(x, 54, 76, 20, 4, '#c0c6d0'); orect(x, 55, 81, 18, 4, '#a0a6b4'); orect(x, 56, 86, 16, 4, '#8a8f9c');
    orect(x, 60, 91, 8, 3, '#4a4f5a');
    Font.draw(x, '4K', 64, 81, '#14101c', 1, 'center');
    // wi-fi
    for (let i = 0; i < 3; i++) {
      if (Math.floor(b.anim * 4) % 4 > i) {
        const r = 4 + i * 4;
        for (let a = -0.9; a <= 0.9; a += 0.15) prect(x, 88 + Math.sin(a) * r, 34 - Math.cos(a) * r, 1, 1, '#40f0ff');
      }
    }
  },
  vacuum(x, b) {
    const en = b.hp < b.maxhp * 0.5;
    pellipse(x, 64, 70, 23, 17, '#14101c');
    pellipse(x, 64, 70, 22, 16, '#3c414f');
    pellipse(x, 64, 65, 23, 17, '#14101c');
    pellipse(x, 64, 65, 22, 16, en ? '#a3858c' : '#8d93a3');
    pellipse(x, 64, 62, 17, 10, en ? '#c0a0a8' : '#aab0be');
    pellipse(x, 64, 60, 9, 4, '#d2d7e2');
    // olhos
    prect(x, 52, 61, 7, 5, '#ff2a2a'); prect(x, 69, 61, 7, 5, '#ff2a2a');
    prect(x, 54, 62, 2, 2, '#ffe0e0'); prect(x, 71, 62, 2, 2, '#ffe0e0');
    pline(x, 50, 57, 59, 60, '#14101c', 2); pline(x, 78, 57, 69, 60, '#14101c', 2);
    // boca de sucção
    const open = b.state === 'suck' ? 3 + Math.round(Math.sin(b.anim * 30)) : 0;
    prect(x, 53, 69, 22, 5 + open, '#14101c');
    for (let i = 0; i < 5; i++) prect(x, 54 + i * 4, 69, 2, 2, '#e0e0e0');
    if (open) prect(x, 56, 72, 16, open, '#3a1020');
    Font.draw(x, 'RX-9', 64, 77 + open, '#ffd040', 1, 'center');
    // escovas laterais
    for (const s of [-1, 1]) {
      const cx = 64 + s * 22, cy = 76;
      for (let k = 0; k < 3; k++) {
        const a = b.anim * 14 * s + (k * TAU) / 3;
        pline(x, cx, cy, cx + Math.cos(a) * 8, cy + Math.sin(a) * 5, '#cfcfcf');
      }
      pc(x, cx, cy, 2, '#555');
    }
  },
  arm(x, b) {
    const en = b.hp < b.maxhp * 0.5;
    // esteiras
    orect(x, 38, 84, 52, 8, '#2a2a2a');
    for (let i = 0; i < 8; i++) prect(x, 40 + ((i * 6 + Math.floor(b.anim * 30)) % 48), 86, 3, 4, '#5a5a5a');
    // base
    orect(x, 42, 66, 44, 18, en ? '#e07a20' : '#d9a320');
    prect(x, 42, 66, 44, 2, '#f5d060');
    for (let i = 0; i < 6; i++) prect(x, 44 + i * 7, 79, 4, 3, '#14101c');
    Font.draw(x, 'BM-01', 64, 71, '#14101c', 1, 'center');
    // cabine
    orect(x, 52, 54, 24, 12, '#b8861a');
    prect(x, 55, 57, 18, 5, '#14101c');
    const ex = 59 + Math.round(Math.sin(b.anim * 2) * 4);
    prect(x, ex, 58, 5, 3, '#ff2a2a');
    // braço
    let a1 = -2.3, a2 = -0.6;
    if (b.state === 'slam') { a1 = -1.9 + Math.sin(b.anim * 12) * 0.5; a2 = -0.2 + Math.sin(b.anim * 12) * 0.9; }
    else if (b.state === 'spiral') { a1 = -1.6 + Math.sin(b.anim * 6) * 0.8; a2 = a1 + 0.8; }
    const sx = 72, sy = 56;
    const ex1 = sx + Math.cos(a1) * 18, ey1 = sy + Math.sin(a1) * 18;
    const ex2 = ex1 + Math.cos(a1 + a2) * 16, ey2 = ey1 + Math.sin(a1 + a2) * 16;
    pline(x, sx, sy, ex1, ey1, '#14101c', 6); pline(x, sx, sy, ex1, ey1, '#8a8f9c', 4);
    pline(x, ex1, ey1, ex2, ey2, '#14101c', 6); pline(x, ex1, ey1, ex2, ey2, '#a0a6b4', 4);
    pc(x, ex1, ey1, 3, '#14101c'); pc(x, ex1, ey1, 2, '#ffcc33');
    orect(x, Math.round(ex2 - 8), Math.round(ey2 - 6), 16, 12, '#6c7280');
    prect(x, Math.round(ex2 - 8), Math.round(ey2 - 6), 16, 2, '#9aa0ae');
    prect(x, Math.round(ex2 - 2), Math.round(ey2 - 1), 4, 4, en ? '#ff3030' : '#ffcc33');
  },
  spider(x, b) {
    const h = Math.round(b.h || 0);
    pellipse(x, 64, 80, 18 - h / 6, 5, 'rgba(0,0,0,0.4)');
    const oy = -h;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const bx = 64 + s * 6, by = 62 + k * 3 + oy;
        const wig = Math.sin(b.anim * 10 + k * 1.7 + (s > 0 ? 1 : 0)) * 2;
        const kx = 64 + s * (18 + k), ky = 50 + k * 6 + wig + oy;
        const fx = 64 + s * (26 - k), fy = 62 + k * 7 + oy + (h ? 6 : 0);
        pline(x, bx, by, kx, ky, '#14101c', 3); pline(x, kx, ky, fx, fy, '#14101c', 3);
        pline(x, bx, by, kx, ky, '#5a4678', 1); pline(x, kx, ky, fx, fy, '#5a4678', 1);
      }
    }
    pc(x, 64, 72 + oy, 13, '#14101c');
    pc(x, 64, 72 + oy, 12, '#3b2a4a');
    prect(x, 61, 68 + oy, 6, 2, '#3fff8a'); prect(x, 63, 70 + oy, 2, 3, '#3fff8a'); prect(x, 61, 73 + oy, 6, 2, '#3fff8a');
    pc(x, 64, 58 + oy, 9, '#14101c');
    pc(x, 64, 58 + oy, 8, '#4a3660');
    const eyes = [[60, 55], [64, 54], [68, 55], [61, 59], [67, 59], [64, 58]];
    for (const [ex, ey] of eyes) prect(x, ex, ey + oy, 2, 2, '#ff2a4d');
    prect(x, 60, 65 + oy, 2, 4, '#e8e8e8'); prect(x, 66, 65 + oy, 2, 4, '#e8e8e8');
  },
  mae(x, b) {
    const p2 = b.p2;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + b.anim * 0.3;
      const ex = 64 + Math.cos(a) * 38, ey = 64 + Math.sin(a) * 38;
      pline(x, 64, 64, ex, ey, '#14101c', 5);
      pline(x, 64, 64, ex, ey, '#2a2f3c', 3);
      pc(x, ex, ey, 4, '#14101c'); pc(x, ex, ey, 3, '#3a3f4d');
      prect(x, ex - 1, ey - 1, 2, 2, (Math.floor(b.anim * 4) + k) % 2 ? (p2 ? '#ff2a4d' : '#40f0ff') : '#20242e');
    }
    pc(x, 64, 64, 28, '#14101c');
    pc(x, 64, 64, 27, '#2d3240');
    pc(x, 64, 64, 24, '#3d4354');
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + b.anim;
      prect(x, 64 + Math.cos(a) * 25.5, 64 + Math.sin(a) * 25.5, 1, 1, i % 2 ? (p2 ? '#ff2a4d' : '#40f0ff') : '#7a8090');
    }
    pc(x, 64, 64, 20, '#14101c');
    pc(x, 64, 64, 19, p2 ? '#f0d0d4' : '#e8ecf4');
    if (p2) { pline(x, 50, 58, 56, 62, '#a04050'); pline(x, 56, 62, 54, 68, '#a04050'); pline(x, 76, 70, 70, 66, '#a04050'); }
    const la = b.look || 0;
    const ix = 64 + Math.cos(la) * 7, iy = 64 + Math.sin(la) * 7;
    pc(x, ix, iy, 10, '#14101c');
    pc(x, ix, iy, 9, p2 ? '#ff1a3a' : '#ff3a5a');
    pc(x, ix, iy, 6, '#a0102a');
    pc(x, ix, iy, 3, '#14101c');
    prect(x, ix - 5, iy - 5, 3, 2, '#ffffff');
    if ((b.anim % 4) < 0.12) { pc(x, 64, 64, 20, '#2d3240'); prect(x, 44, 63, 41, 2, '#14101c'); }
  },
};
