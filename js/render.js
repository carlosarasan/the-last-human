// =====================================================
// Desenho do mundo, HUD, cenas da história
// =====================================================
let VIGNETTE = null;
function buildVignette() {
  const [c, x] = makeCanvas(VW, VH);
  const g = x.createRadialGradient(VW / 2, VH / 2, VH * 0.35, VW / 2, VH / 2, VW * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.55)');
  x.fillStyle = g; x.fillRect(0, 0, VW, VH);
  VIGNETTE = c;
}

function drawWorld(ctx) {
  const L = W.level;
  const sh = W.shake;
  const cx = Math.round(W.cam.x + (sh ? rand(-sh, sh) : 0));
  const cy = Math.round(W.cam.y + (sh ? rand(-sh, sh) : 0));
  ctx.fillStyle = W.theme.bg; ctx.fillRect(0, 0, VW, VH);
  ctx.save();
  ctx.translate(-cx, -cy);
  ctx.drawImage(L.canvas, 0, 0);

  // portão
  const closed = !W.gateOpen || W.gateLocked;
  for (let y = L.gy - 1; y <= L.gy + 1; y++) {
    const px = (L.AX - 1) * T, py = y * T;
    if (closed) {
      for (let i = 0; i < 3; i++) {
        const col = (Math.floor(W.time * 10) + i) % 2 ? '#ff2a4d' : '#ff8aa0';
        prect(ctx, px + 3 + i * 5, py, 2, 16, col);
      }
      prect(ctx, px, py, 16, 1, '#661020');
    } else if (!W.bossStarted) {
      const a = Math.floor(W.time * 4) % 2;
      if (y === L.gy) Font.draw(ctx, '→', px + 5 + a, py + 4, '#ffd040');
    }
  }

  // zonas de teia
  for (const z of W.zones) {
    const al = Math.min(1, z.life / 1) * 0.5;
    ctx.globalAlpha = al;
    pc(ctx, z.x, z.y, z.r, '#cfe8d8');
    ctx.globalAlpha = al * 1.4;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; pline(ctx, z.x, z.y, z.x + Math.cos(a) * z.r, z.y + Math.sin(a) * z.r, '#ffffff'); }
    pring(ctx, z.x, z.y, z.r * 0.5, '#ffffff');
    ctx.globalAlpha = 1;
  }
  // áreas de perigo (aviso)
  for (const h of W.hazards) {
    const k = 1 - h.t / h.max;
    ctx.globalAlpha = 0.18 + k * 0.3;
    pc(ctx, h.x, h.y, Math.round(h.r * k), h.col);
    ctx.globalAlpha = 1;
    pring(ctx, h.x, h.y, h.r, Math.floor(W.time * 12) % 2 ? h.col : '#ffffff');
  }
  // cones de visão das câmeras
  for (const e of W.enemies) if (e.type === 'camera' && e.ca !== undefined) drawCone(ctx, e.x, e.y - 6, e.ca, 0.38, 115, e.alarm ? 'rgba(255,40,70,0.28)' : 'rgba(255,230,120,0.13)');
  if (W.boss && W.boss.kind === 'eye360' && W.boss.cone !== undefined && W.boss.active && !(W.boss.dying > 0)) drawCone(ctx, W.boss.x, W.boss.y, W.boss.cone, 0.3, 240, (W.boss.lock || 0) > 0.1 ? 'rgba(255,40,70,0.3)' : 'rgba(255,230,120,0.14)');
  // itens
  for (const k of W.pickups) {
    const bob = Math.round(Math.sin(k.t * 4) * 2);
    const id = k.kind === 'item' ? W.phase.item.id : 'health';
    if (k.kind === 'item') {
      ctx.globalAlpha = 0.25 + Math.sin(k.t * 5) * 0.1;
      pc(ctx, k.x, k.y - 4, 9, ITEM_INFO[id].color);
      ctx.globalAlpha = 1;
    }
    pellipse(ctx, k.x, k.y + 4, 4, 1, 'rgba(0,0,0,0.4)');
    ctx.drawImage(SPR.items[id].img, Math.round(k.x - 6), Math.round(k.y - 10 + bob));
  }

  // entidades ordenadas por Y
  const list = [];
  for (const e of W.enemies) list.push(e);
  for (const p of W.players && W.players.length ? W.players : [W.player]) if (p) list.push(p);
  if (W.boss) list.push(W.boss);
  list.sort((a, b) => a.y - b.y);
  for (const e of list) {
    if (e.ch) drawPlayer(ctx, e);
    else if (e.isBoss) drawBoss(ctx, e);
    else drawEnemy(ctx, e);
  }

  // lasers da M.A.E.
  if (W.boss && W.boss.lasers && W.boss.lasers.length) {
    const b = W.boss, active = b.lt > 1.1;
    for (const l of b.lasers) {
      const ex = b.x + Math.cos(l.a) * l.len, ey = b.y + Math.sin(l.a) * l.len;
      if (active) {
        ctx.globalAlpha = 0.5; pline(ctx, b.x, b.y, ex, ey, '#ff2a4d', 7); ctx.globalAlpha = 1;
        pline(ctx, b.x, b.y, ex, ey, '#ff8aa0', 3);
        pline(ctx, b.x, b.y, ex, ey, '#ffffff', 1);
        particles(ex, ey, 1, ['#ff2a4d', '#ffffff'], 50, 0.3);
      } else if (Math.floor(W.time * 14) % 2) {
        pline(ctx, b.x, b.y, ex, ey, 'rgba(255,42,77,0.7)', 1);
      }
    }
  }

  // feixe de luz da Luzia
  if (W.boss && W.boss.beam) {
    const b = W.boss, bm = b.beam, ex = b.x + Math.cos(bm.a) * bm.len, ey = b.y + Math.sin(bm.a) * bm.len;
    if (bm.t > 0.75) {
      ctx.globalAlpha = 0.5; pline(ctx, b.x, b.y, ex, ey, '#fff6c0', 9); ctx.globalAlpha = 1;
      pline(ctx, b.x, b.y, ex, ey, '#ffe070', 4); pline(ctx, b.x, b.y, ex, ey, '#ffffff', 1);
    } else if (Math.floor(W.time * 14) % 2) pline(ctx, b.x, b.y, ex, ey, 'rgba(255,240,160,0.7)', 1);
  }
  drawBullets(ctx);
  drawEffects(ctx);
  for (const q of W.particles) {
    ctx.globalAlpha = Math.min(1, q.life * 3);
    ctx.fillStyle = q.col;
    ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size);
  }
  ctx.globalAlpha = 1;
  for (const t of W.texts) {
    ctx.globalAlpha = Math.min(1, t.life * 3);
    Font.draw(ctx, t.text, t.x, t.y, t.col, 1, 'center', '#14101c');
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  if (W.dark > 0) drawDarkness(ctx, cx, cy);
  drawAmbient(ctx);
  ctx.fillStyle = W.theme.tint; ctx.fillRect(0, 0, VW, VH);
  if (W.boss && W.boss.p2) { ctx.fillStyle = 'rgba(255,0,40,' + (0.05 + Math.sin(W.time * 3) * 0.03) + ')'; ctx.fillRect(0, 0, VW, VH); }
  ctx.drawImage(VIGNETTE, 0, 0);
  if (W.flash > 0) { ctx.globalAlpha = Math.min(0.7, W.flash * 3); ctx.fillStyle = W.flashCol; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
}

// "modo economia de energia": tudo escuro, menos em volta do herói e da Luzia
const [darkCv, darkCtx] = makeCanvas(VW, VH);
function drawDarkness(ctx, cx, cy) {
  const k = Math.min(1, W.dark * 2);
  darkCtx.globalCompositeOperation = 'source-over';
  darkCtx.clearRect(0, 0, VW, VH);
  darkCtx.fillStyle = 'rgba(2,0,10,' + (0.9 * k) + ')';
  darkCtx.fillRect(0, 0, VW, VH);
  darkCtx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => {
    const g = darkCtx.createRadialGradient(x, y, r * 0.3, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    darkCtx.fillStyle = g; darkCtx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  for (const p of W.players && W.players.length ? W.players : [W.player]) if (p && !p.dead) hole(p.x - cx, p.y - 4 - cy, 52);
  if (W.boss) hole(W.boss.x - cx, W.boss.y - cy, 34);
  for (const b of W.bullets) if (b.kind === 'light') hole(b.x - cx, b.y - cy, 9);
  darkCtx.globalCompositeOperation = 'source-over';
  ctx.drawImage(darkCv, 0, 0);
}

function drawCone(ctx, x, y, a, half, len, col) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, len, a - half, a + half); ctx.closePath(); ctx.fill();
}

function drawPlayer(ctx, p) {
  if (p.dead) {
    // multijogador: lápide com o tempo para voltar
    if (W.mp) {
      prect(ctx, p.x - 4, p.y - 8, 8, 10, '#6a6680'); prect(ctx, p.x - 1, p.y - 6, 2, 6, '#2a2638'); prect(ctx, p.x - 3, p.y - 4, 6, 2, '#2a2638');
      if (p.reviveT > 0) Font.draw(ctx, Math.ceil(p.reviveT) + 'S', p.x, p.y - 18, '#ffd040', 1, 'center', '#000');
    }
    return;
  }
  if (W.mp && p.name) Font.draw(ctx, p.name, p.x, p.y - 22, p === W.player ? '#ffd040' : '#ffffff', 1, 'center', '#000');
  const blink = p.invuln > 0 && !p.special && p.dashT <= 0 && Math.floor(p.invuln * 20) % 2 === 0;
  pellipse(ctx, p.x, p.y + p.hh, 5, 2, 'rgba(0,0,0,0.4)');
  if (blink) return;
  const up = Math.sin(p.facing) < -0.4;
  let wAng = p.atkT > 0 && (p.ch.weapon === 'bow' || p.ch.weapon === 'emp') ? p.atkAng : p.facing;
  if (p.ch.weapon === 'sword' && p.atkT > 0) wAng = p.facing - 1.3 + 2.6 * (1 - p.atkT / 0.18);
  if (p.ch.weapon === 'pan' && p.atkT > 0) wAng = p.facing - 1.6 + 3.2 * (1 - p.atkT / 0.18);
  if (p.special && p.special.kind === 'spin') wAng = p.spinA;
  const hx = Math.round(p.x + (p.flip ? -3 : 3)), hy = Math.round(p.y - 3);
  const drawW = () => { ctx.save(); ctx.translate(hx, hy); ctx.rotate(wAng); drawWeaponLocal(ctx, p.ch.weapon, p); ctx.restore(); };
  if (up) drawW();
  const frame = p.moving ? 1 + (Math.floor(p.walkT * 8) % 2) : 0;
  const custom = CustomArt[p.ch.id];
  ctx.save();
  ctx.translate(Math.round(p.x), 0);
  if (p.flip) ctx.scale(-1, 1);
  if (custom) {
    const fs = custom.height, n = Math.max(1, Math.floor(custom.width / fs));
    let fi = p.atkT > 0 && n > 3 ? 3 : Math.min(frame, n - 1);
    ctx.drawImage(custom, fi * fs, 0, fs, fs, -Math.floor(fs / 2), Math.round(p.y + p.hh - fs), fs, fs);
  } else {
    const fr = SPR.chars[p.ch.id][frame];
    ctx.drawImage(p.hurtFlash > 0 ? fr.white : fr.img, -8, Math.round(p.y + p.hh - 16 - (frame ? 0 : 0)));
  }
  ctx.restore();
  if (!up) drawW();
  if (p.special && p.special.kind === 'lassoSpin') {
    const rx = p.x + Math.cos(p.spinA) * 52, ry = p.y - 3 + Math.sin(p.spinA) * 40;
    pline(ctx, hx, hy, rx, ry, '#c8a060');
    pring(ctx, rx, ry, 6, '#e0c080');
    pring(ctx, rx, ry, 5, '#8a6030');
    ctx.globalAlpha = 0.25; pring(ctx, p.x, p.y - 3, 52, '#c8a060'); ctx.globalAlpha = 1;
  }
}

function drawEnemy(ctx, e) {
  const spr = SPR.enemies[e.type];
  const fr = spr[Math.floor(e.anim * 6) % spr.length];
  const img = e.flash > 0 ? fr.white : fr.img;
  let ox = e.x - img.width / 2, oy = e.y + e.hh - img.height;
  if (e.def.fly) oy -= 7 + Math.sin(e.anim * 4) * 2;
  if (e.state === 'wind') ox += rand(-1, 1);
  pellipse(ctx, e.x, e.y + e.hh, e.r - 1, 2, 'rgba(0,0,0,0.35)');
  ctx.drawImage(img, Math.round(ox), Math.round(oy));
  if (e.type === 'turret') {
    ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y - 3)); ctx.rotate(e.aim);
    prect(ctx, 2, -1, 7, 3, '#14101c'); prect(ctx, 3, 0, 6, 1, '#a9b0bf');
    ctx.restore();
  }
  if (e.state === 'wind') Font.draw(ctx, '!', e.x, oy - 9, '#ff3030', 1, 'center');
  if (e.type === 'lamp' && e.state === 'charge') {
    ctx.globalAlpha = 0.3 + (0.6 - e.st) * 0.8;
    pc(ctx, e.x, oy + 6, Math.round(6 + (0.6 - e.st) * 14), '#fff6c0');
    ctx.globalAlpha = 1;
  }
  if (e.stun > 0) {
    for (let i = 0; i < 3; i++) {
      const a = W.time * 6 + (i * TAU) / 3;
      prect(ctx, e.x + Math.cos(a) * 6, oy - 3 + Math.sin(a) * 2, 1, 1, '#40f0ff');
    }
  }
  if (e.hp < e.maxhp) {
    prect(ctx, e.x - 7, oy - 4, 14, 2, '#14101c');
    prect(ctx, e.x - 7, oy - 4, Math.max(1, Math.round(14 * e.hp / e.maxhp)), 2, '#ff4a5a');
  }
}

function drawBoss(ctx, b) {
  if (b.kind !== 'spider' && b.kind !== 'mae' && b.kind !== 'eye360') pellipse(ctx, b.x, b.y + b.r * 0.6, b.r + 2, 5, 'rgba(0,0,0,0.4)');
  const img = drawBossSprite(b);
  const sx = b.shx || 0;
  if (b.dying > 0 && Math.floor(b.dying * 15) % 2) return;
  ctx.drawImage(img, Math.round(b.x - 64 + sx), Math.round(b.y - 64 - (b.kind === 'spider' ? 8 : b.kind === 'dronex' ? b.h || 0 : 0)));
  if (b.shield) {
    ctx.globalAlpha = 0.35 + Math.sin(W.time * 8) * 0.15;
    pring(ctx, b.x, b.y, b.r + 10, '#40f0ff', 2);
    pring(ctx, b.x, b.y, b.r + 14, '#a0ffff', 1);
    ctx.globalAlpha = 1;
    if (Math.floor(W.time * 2) % 2) Font.draw(ctx, 'ESCUDO DE DADOS', b.x, b.y - b.r - 22, '#40f0ff', 1, 'center', '#000');
  }
  if (b.stun > 0) {
    for (let i = 0; i < 5; i++) {
      const a = W.time * 5 + (i * TAU) / 5;
      Font.draw(ctx, '★', b.x + Math.cos(a) * 16, b.y - b.r - 10 + Math.sin(a) * 4, '#40f0ff', 1, 'center');
    }
  }
}

function drawBullets(ctx) {
  for (const b of W.bullets) {
    const x = Math.round(b.x), y = Math.round(b.y);
    switch (b.kind) {
      case 'arrow': {
        const s = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / s, uy = b.vy / s;
        pline(ctx, x - ux * 7, y - uy * 7, x, y, '#c8a060');
        prect(ctx, x - ux * 7, y - uy * 7, 1, 1, '#ffffff');
        prect(ctx, x, y, 2, 2, '#e8eef8');
        break;
      }
      case 'emp':
        pc(ctx, x, y, 4 + (Math.floor(b.age * 20) % 2), 'rgba(64,240,255,0.35)');
        pc(ctx, x, y, 3, '#40f0ff'); pc(ctx, x, y, 1, '#ffffff');
        break;
      case 'dust': pc(ctx, x, y, 3, '#5a5040'); pc(ctx, x, y, 2, '#b5ab98'); break;
      case 'bolt': pc(ctx, x, y, 3, '#7a2a00'); pc(ctx, x, y, 2, '#ff9a20'); prect(ctx, x, y, 1, 1, '#ffe070'); break;
      case 'web': pc(ctx, x, y, 4, '#6a8a70'); pc(ctx, x, y, 3, '#d0ffd8'); prect(ctx, x - 1, y - 1, 1, 1, '#ffffff'); break;
      case 'ad': orect(ctx, x - 2, y - 2, 5, 4, '#2f5bd6'); prect(ctx, x, y - 1, 1, 2, '#ffffff'); break;
      case 'missile': {
        const s = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / s, uy = b.vy / s;
        pline(ctx, x - ux * 6, y - uy * 6, x, y, '#c0c6d0', 2);
        prect(ctx, x, y, 2, 2, '#ff2a2a');
        prect(ctx, x - ux * 8, y - uy * 8, 2, 2, Math.floor(b.age * 20) % 2 ? '#ffd040' : '#ff8a20');
        break;
      }
      case 'light':
        ctx.globalAlpha = 0.4; pc(ctx, x, y, 4, b.col || '#fff6c0'); ctx.globalAlpha = 1;
        pc(ctx, x, y, 2, b.col || '#fff6c0'); prect(ctx, x, y, 1, 1, '#ffffff');
        break;
      default:
        pc(ctx, x, y, b.r, '#7a0020'); pc(ctx, x, y, b.r - 1, '#ff2a4d'); prect(ctx, x, y, 1, 1, '#ffd0d8');
    }
  }
}

function drawEffects(ctx) {
  for (const e of W.effects) {
    const k = 1 - e.life / e.max;
    ctx.globalAlpha = Math.max(0, e.life / e.max);
    switch (e.kind) {
      case 'slash':
        for (let i = 0; i <= 14; i++) {
          const a = e.a - 1.2 + (2.4 * i) / 14;
          for (let rr = e.r - 4; rr <= e.r + 2; rr++) prect(ctx, e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr, 1, 1, rr > e.r - 1 ? '#ffffff' : '#a0c8ff');
        }
        break;
      case 'thrust':
        pline(ctx, e.x + Math.cos(e.a) * 8, e.y + Math.sin(e.a) * 8, e.x + Math.cos(e.a) * (8 + e.r * (0.5 + k * 0.5)), e.y + Math.sin(e.a) * (8 + e.r * (0.5 + k * 0.5)), '#ffffff', 2);
        break;
      case 'ring':
        pring(ctx, e.x, e.y, lerp(e.r, e.r1, k), e.col, 2);
        break;
      case 'lasso': {
        ctx.globalAlpha = 1;
        const ext = Math.sin(k * Math.PI) * e.r;
        const sag = Math.sin(k * Math.PI) * 4;
        const ex = e.x + Math.cos(e.a) * ext, ey = e.y + Math.sin(e.a) * ext;
        const mx = (e.x + ex) / 2 - Math.sin(e.a) * sag, my = (e.y + ey) / 2 + Math.cos(e.a) * sag;
        pline(ctx, e.x, e.y, mx, my, '#c8a060'); pline(ctx, mx, my, ex, ey, '#c8a060');
        pring(ctx, ex + Math.cos(e.a) * 3, ey + Math.sin(e.a) * 3, 3, '#e0c080');
        break;
      }
      case 'boom':
        pc(ctx, e.x, e.y, Math.max(1, Math.round(e.r * (0.4 + k * 0.6))), k < 0.4 ? '#ffffff' : '#ff9a30');
        if (k > 0.3) pc(ctx, e.x, e.y, Math.max(1, Math.round(e.r * (k - 0.2))), '#ffd040');
        break;
    }
  }
  ctx.globalAlpha = 1;
}

function drawAmbient(ctx) {
  const kind = W.theme.ambient;
  for (const a of W.ambient) {
    if (kind === 'rain') { ctx.fillStyle = 'rgba(150,180,255,0.35)'; ctx.fillRect(Math.round(a.x), Math.round(a.y), 1, 4); }
    else if (kind === 'sparks') { ctx.fillStyle = Math.sin(W.time * 8 + a.ph) > 0 ? '#ffb040' : '#ff6a20'; ctx.globalAlpha = 0.7; ctx.fillRect(Math.round(a.x), Math.round(a.y), 1, 1); }
    else if (kind === 'fireflies') { ctx.globalAlpha = 0.4 + Math.sin(W.time * 3 + a.ph) * 0.4; ctx.fillStyle = a.s > 0.75 ? '#7affe0' : '#d8ff60'; ctx.fillRect(Math.round(a.x), Math.round(a.y), 1, 1); }
    else if (kind === 'glow') { ctx.globalAlpha = 0.25 + Math.sin(W.time * 2 + a.ph) * 0.2; ctx.fillStyle = LIGHT_COLS[Math.floor(a.ph * 4) % 4]; ctx.fillRect(Math.round(a.x), Math.round(a.y), 2, 2); }
    else { ctx.globalAlpha = 0.35; ctx.fillStyle = a.s > 0.75 ? '#2ad0ff' : '#3fff8a'; ctx.fillRect(Math.round(a.x), Math.round(a.y), 1, 3); }
  }
  ctx.globalAlpha = 1;
}

// ---------------- HUD ----------------
function drawBar(ctx, x, y, w, h, ratio, col, bg = '#14101c', hi = null) {
  prect(ctx, x - 1, y - 1, w + 2, h + 2, '#000000');
  prect(ctx, x, y, w, h, bg);
  const fw = Math.max(0, Math.round(w * clamp(ratio, 0, 1)));
  prect(ctx, x, y, fw, h, col);
  if (hi && fw > 0) prect(ctx, x, y, fw, 1, hi);
}

function drawHUD(ctx) {
  const p = W.player;
  // retrato
  orect(ctx, 5, 5, 20, 20, '#1f1a30', '#000');
  drawHeroPortrait(ctx, p.ch, 7, 6, 16);
  Font.draw(ctx, 'NV' + p.lvl, 15, 28, '#6aff8a', 1, 'center', '#000');
  Font.draw(ctx, 'VIDA', 30, 6, '#ff7080', 1, 'left', '#000');
  drawBar(ctx, 56, 6, 84, 6, p.hp / p.maxhp, p.hp / p.maxhp < 0.3 && Math.floor(W.time * 6) % 2 ? '#ff9aa0' : '#e83a4a', '#3a0a14', '#ff8a96');
  Font.draw(ctx, Math.ceil(p.hp) + '/' + p.maxhp, 144, 6, '#ffffff', 1, 'left', '#000');
  Font.draw(ctx, 'ESP', 30, 17, '#ffd040', 1, 'left', '#000');
  const full = p.energy >= 100;
  drawBar(ctx, 56, 17, 84, 4, p.energy / 100, full ? (Math.floor(W.time * 8) % 2 ? '#ffffff' : '#ffd040') : '#c89a20', '#2a2008');
  if (full && !p.special) Font.draw(ctx, Touch.active ? 'ESPECIAL PRONTO!' : 'ESPECIAL PRONTO! [K]', 144, 16, Math.floor(W.time * 4) % 2 ? '#ffd040' : '#fff4c0', 1, 'left', '#000');

  // multijogador: vida dos colegas e aviso de quando voltar
  if (W.mp) {
    let i = 0;
    for (const q of W.players) {
      if (q === p) continue;
      const y = 40 + i * 10; i++;
      Font.draw(ctx, (q.name || '').slice(0, 8), 6, y, q.dead ? '#6a6080' : '#ffffff', 1, 'left', '#000');
      drawBar(ctx, 58, y + 1, 40, 4, q.dead ? 0 : q.hp / q.maxhp, '#e83a4a', '#3a0a14');
    }
    if (p.dead) {
      prect(ctx, 0, 92, VW, 30, 'rgba(0,0,0,0.6)');
      Font.draw(ctx, p.reviveT > 0 ? 'VOCÊ CAIU! VOLTA EM ' + Math.ceil(p.reviveT) + ' SEGUNDOS' : 'VOCÊ CAIU!', VW / 2, 102, '#ffd040', 1, 'center', '#000');
    }
  }

  // contador de itens
  const id = W.phase.item.id;
  const txt = W.collected + '/' + W.phase.need;
  const done = W.collected >= W.phase.need;
  orect(ctx, VW - 66, 5, 61, 16, '#1f1a30', '#000');
  ctx.drawImage(SPR.items[id].img, VW - 63, 7);
  Font.draw(ctx, txt, VW - 48, 9, done ? '#6aff8a' : '#ffffff');
  // objetivo
  let obj, ocol = ITEM_INFO[id].color;
  if (W.bossStarted) { obj = 'DERROTE O CHEFÃO!'; ocol = '#ff5a7a'; }
  else if (done) { obj = 'VÁ ATÉ O PORTÃO DO CHEFE →'; ocol = '#6aff8a'; }
  else obj = 'ENCONTRE ' + W.phase.item.art + ' ' + W.phase.item.plural;
  Font.draw(ctx, obj, VW - 6, 26, ocol, 1, 'right', '#000');

  // seta para o objetivo
  if (!W.bossStarted && !p.dead) drawObjectiveArrow(ctx);

  // barra do chefe
  const b = W.boss;
  if (b && W.bossStarted && b.active) {
    Font.draw(ctx, b.def.name, VW / 2, VH - 25, '#ff5a7a', 1, 'center', '#000');
    drawBar(ctx, 52, VH - 13, VW - 104, 6, b.hp / b.maxhp, b.flash > 0 ? '#ffffff' : '#e8304a', '#3a0a14', '#ff8a96');
  }

  // dica de controles
  if (W.hint > 0) {
    ctx.globalAlpha = Math.min(1, W.hint);
    prect(ctx, 0, VH - 18, VW, 18, 'rgba(0,0,0,0.6)');
    if (Touch.active) {
      prect(ctx, 0, 50, VW, 14, 'rgba(0,0,0,0.6)');
      Font.draw(ctx, 'ESQUERDA: MOVER | ATQ: ATACAR | ESP: ESPECIAL | ESQ: ESQUIVA', VW / 2, 54, '#ffffff', 1, 'center');
    } else Font.draw(ctx, 'WASD/SETAS MOVER | J ATACAR | K ESPECIAL | L ESQUIVA | ESC PAUSA', VW / 2, VH - 12, '#ffffff', 1, 'center');
    ctx.globalAlpha = 1;
  }

  // mensagem central
  if (W.msg) {
    const a = Math.min(1, W.msg.t * 2);
    ctx.globalAlpha = a;
    prect(ctx, 0, 70, VW, W.msg.extra ? 52 : 40, 'rgba(0,0,0,0.6)');
    Font.draw(ctx, W.msg.title, VW / 2, 77, '#ffd040', 2, 'center', '#000');
    Font.draw(ctx, W.msg.sub, VW / 2, 97, '#ffffff', 1, 'center', '#000');
    if (W.msg.extra) Font.draw(ctx, W.msg.extra, VW / 2, 109, '#6aff8a', 1, 'center', '#000');
    ctx.globalAlpha = 1;
  }

  // fala de chefão
  if (W.banner) {
    const a = Math.min(1, W.banner.t * 2, (W.banner.max - W.banner.t) * 4);
    ctx.globalAlpha = a;
    const lines = Font.wrap(W.banner.text, 56);
    const h = 18 + lines.length * 10;
    orect(ctx, 24, 44, VW - 48, h, 'rgba(20,10,20,0.9)', '#ff2a4d');
    Font.draw(ctx, W.banner.who, 32, 48, W.banner.col);
    lines.forEach((l, i) => Font.draw(ctx, l, 32, 60 + i * 10, '#ffffff'));
    ctx.globalAlpha = 1;
  }

  // apresentação do chefe
  if (W.introT > 0 && W.boss) {
    const k = Math.min(1, (2.8 - W.introT) * 3);
    prect(ctx, 0, 0, VW, Math.round(22 * k), '#000000');
    prect(ctx, 0, VH - Math.round(22 * k), VW, Math.round(22 * k), '#000000');
    if (W.introT < 2.3) {
      Font.draw(ctx, 'ALERTA: CHEFÃO', VW / 2, VH - 44, Math.floor(W.time * 8) % 2 ? '#ff2a4d' : '#ffffff', 1, 'center', '#000');
      Font.draw(ctx, W.boss.def.name, VW / 2, VH - 32, '#ffd040', 1, 'center', '#000');
    }
  }
}

function drawObjectiveArrow(ctx) {
  const p = W.player, L = W.level;
  let tx, ty, icon = null;
  if (W.collected >= W.phase.need) { tx = (L.AX - 0.5) * T; ty = (L.gy + 0.5) * T; }
  else {
    let best = null, bd = 1e9;
    for (const k of W.pickups) if (k.kind === 'item') { const d = dist(p.x, p.y, k.x, k.y); if (d < bd) { bd = d; best = k; } }
    if (!best) return;
    tx = best.x; ty = best.y; icon = SPR.items[W.phase.item.id].img;
  }
  const sx = tx - W.cam.x, sy = ty - W.cam.y;
  if (sx > 10 && sx < VW - 10 && sy > 30 && sy < VH - 10) return;
  const cx = VW / 2, cy = VH / 2 + 6;
  const dx = sx - cx, dy = sy - cy;
  const k = Math.min((VW / 2 - 16) / Math.abs(dx || 0.001), (VH / 2 - 22) / Math.abs(dy || 0.001));
  const ax = cx + dx * k, ay = cy + dy * k, a = Math.atan2(dy, dx);
  const pulse = Math.floor(W.time * 5) % 2;
  ctx.save();
  ctx.translate(Math.round(ax), Math.round(ay));
  ctx.rotate(a);
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = pulse ? '#ffd040' : '#fff4a0';
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -4); ctx.lineTo(-1, 0); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (icon) ctx.drawImage(icon, Math.round(ax - Math.cos(a) * 14 - 6), Math.round(ay - Math.sin(a) * 14 - 6));
  else Font.draw(ctx, 'CHEFE', ax - Math.cos(a) * 18, ay - Math.sin(a) * 12 - 3, '#ff5a7a', 1, 'center', '#000');
}

// ---------------- fundo do título / cenas ----------------
let SKYLINE = null;
function buildSkyline() {
  const r = mulberry32(99);
  const layers = [];
  for (let l = 0; l < 3; l++) {
    const bs = [];
    let x = 0;
    while (x < VW * 2) {
      const w = 14 + Math.floor(r() * 26), h = 30 + Math.floor(r() * (60 + l * 25));
      const wins = [];
      for (let i = 0; i < 12; i++) wins.push([2 + Math.floor(r() * (w - 5)), 4 + Math.floor(r() * (h - 8)), r() < 0.5 ? pick(['#ff3ea5', '#3ff0ff', '#ffd23f']) : null]);
      bs.push({ x, w, h, wins, ant: r() < 0.3 });
      x += w + Math.floor(r() * 6);
    }
    layers.push(bs);
  }
  const stars = [];
  for (let i = 0; i < 70; i++) stars.push([Math.floor(r() * VW), Math.floor(r() * 120), r()]);
  SKYLINE = { layers, stars };
}

function drawSkyBg(ctx, t, opts = {}) {
  const bands = ['#0a0818', '#120c26', '#1a0f30', '#26113a', '#341342', '#3e1446'];
  for (let i = 0; i < bands.length; i++) prect(ctx, 0, i * 30, VW, 31, bands[i]);
  prect(ctx, 0, 180, VW, 36, '#3e1446');
  for (const [x, y, s] of SKYLINE.stars) {
    if (Math.sin(t * 2 + s * 20) > -0.3) prect(ctx, x, y, 1, 1, s > 0.8 ? '#ffffff' : '#8a7aa8');
  }
  if (opts.eye !== false) drawSkyEye(ctx, opts.eyeX || VW / 2 + 90, opts.eyeY || 58, t, opts.eyeSize || 22);
  const cols = ['#1d1233', '#150c28', '#0c0718'];
  SKYLINE.layers.forEach((bs, l) => {
    const off = (t * (6 + l * 10)) % (VW * 1.2);
    for (const b of bs) {
      let x = Math.round(b.x - off);
      if (x + b.w < 0) x += Math.round(VW * 1.2 * Math.ceil((-x) / (VW * 1.2)));
      if (x > VW) continue;
      const y = VH - b.h - l * 4 + 10;
      prect(ctx, x, y, b.w, b.h + 20, cols[l]);
      if (b.ant) prect(ctx, x + Math.floor(b.w / 2), y - 8, 1, 8, cols[l]);
      if (b.ant && Math.floor(t * 2) % 2) prect(ctx, x + Math.floor(b.w / 2), y - 9, 1, 1, '#ff2a4d');
      if (l === 2) for (const [wx, wy, c] of b.wins) if (c) prect(ctx, x + wx, y + wy, 2, 2, c);
    }
  });
}

function drawSkyEye(ctx, x, y, t, r) {
  ctx.globalAlpha = 0.25 + Math.sin(t * 2) * 0.08;
  pc(ctx, x, y, r + 8, '#ff2a4d');
  ctx.globalAlpha = 1;
  pc(ctx, x, y, r, '#14101c');
  pc(ctx, x, y, r - 2, '#e8ecf4');
  const ix = x + Math.cos(t * 0.7) * r * 0.3, iy = y + Math.sin(t * 0.9) * r * 0.2;
  pc(ctx, ix, iy, Math.round(r * 0.45), '#ff2a4d');
  pc(ctx, ix, iy, Math.round(r * 0.2), '#14101c');
  prect(ctx, ix - r * 0.3, iy - r * 0.3, 2, 2, '#ffffff');
}

function drawMiniRobot(ctx, x, y, t, i) {
  const bob = Math.floor(t * 6 + i) % 2;
  const spr = SPR.enemies[['walker', 'roller', 'drone', 'turret', 'walker'][i % 5]];
  ctx.drawImage(spr[bob].img, x, y, 32, 32);
}

function drawScene(ctx, scene, t, phase) {
  switch (scene) {
    case 'city':
      drawSkyBg(ctx, t, { eye: false });
      break;
    case 'lab': {
      prect(ctx, 0, 0, VW, VH, '#0b0d16');
      for (let i = 0; i < 12; i++) prect(ctx, i * 34, 0, 1, 140, '#141826');
      orect(ctx, 112, 18, 160, 96, '#1b2030', '#3a4258');
      prect(ctx, 118, 24, 148, 84, '#06121a');
      Font.draw(ctx, 'M.A.E. v9.0', 192, 34, '#40f0ff', 2, 'center');
      Font.draw(ctx, 'STATUS: ONLINE', 192, 58, '#3fff8a', 1, 'center');
      const pct = Math.min(100, Math.floor(t * 40));
      drawBar(ctx, 140, 74, 104, 6, pct / 100, '#40f0ff', '#0a2030');
      Font.draw(ctx, pct + '%', 192, 88, '#ffffff', 1, 'center');
      if (Math.floor(t * 2) % 2) prect(ctx, 236, 96, 6, 2, '#40f0ff');
      orect(ctx, 176, 114, 32, 10, '#2a3040', '#3a4258');
      break;
    }
    case 'eye':
      prect(ctx, 0, 0, VW, VH, '#0a0410');
      for (let i = 0; i < 30; i++) prect(ctx, (i * 53) % VW, (i * 37) % 140, 1, 1, '#4a2a5a');
      drawSkyEye(ctx, VW / 2, 68, t, 46);
      break;
    case 'robots': {
      drawSkyBg(ctx, t, { eye: true });
      for (let i = 0; i < 7; i++) drawMiniRobot(ctx, ((i * 56 + t * 22) % (VW + 40)) - 40, 104 + (i % 2) * 8, t, i);
      break;
    }
    case 'fridge': {
      prect(ctx, 0, 0, VW, VH, '#1a1626');
      prect(ctx, 0, 120, VW, 30, '#2a2438');
      orect(ctx, 160, 20, 64, 108, '#d8dce6');
      prect(ctx, 160, 64, 64, 2, '#14101c');
      prect(ctx, 214, 30, 3, 24, '#8a90a0'); prect(ctx, 214, 72, 3, 30, '#8a90a0');
      orect(ctx, 172, 30, 24, 12, '#0a1a20');
      Font.draw(ctx, '>:(', 184, 33, '#ff2a4d', 1, 'center');
      orect(ctx, 182, 80, 20, 16, '#ffd23f');
      pring(ctx, 192, 78, 6, '#b0b0b0', 2);
      prect(ctx, 191, 86, 2, 4, '#14101c');
      if (Math.floor(t * 3) % 2) Font.draw(ctx, 'SORVETE BLOQUEADO', 192, 132, '#ff5a7a', 1, 'center');
      break;
    }
    case 'heroes': {
      drawSkyBg(ctx, t, { eye: true });
      prect(ctx, 0, 118, VW, 30, '#0c0718');
      CHARACTERS.forEach((c, i) => {
        const x = 48 + i * 50, bob = Math.floor(t * 3 + i) % 2;
        drawHeroBody(ctx, c, x, 86 - bob, 32, 0);
      });
      break;
    }
    case 'sector': {
      const th = phase ? THEMES[phase.theme] : THEMES.city;
      prect(ctx, 0, 0, VW, VH, th.bg);
      const r = mulberry32(phase ? phase.seed : 1);
      for (let y = 0; y < 10; y++) for (let x = 0; x < 25; x++) { if (r() < 0.75) th.floor(ctx, x * 16, y * 16, r); else th.wallTop(ctx, x * 16, y * 16, r); }
      prect(ctx, 0, 0, VW, 146, 'rgba(0,0,0,0.55)');
      if (phase) {
        Font.draw(ctx, 'SETOR ' + phase.num, VW / 2, 20, '#ffd040', 2, 'center', '#000');
        Font.draw(ctx, phase.name, VW / 2, 42, '#ffffff', 2, 'center', '#000');
        const id = phase.item.id, s = 4;
        const bob = Math.round(Math.sin(t * 3) * 3);
        ctx.globalAlpha = 0.3; pc(ctx, VW / 2, 92, 26, ITEM_INFO[id].color); ctx.globalAlpha = 1;
        ctx.drawImage(SPR.items[id].img, VW / 2 - 24, 68 + bob, 12 * s, 12 * s);
        Font.draw(ctx, 'OBJETIVO: ' + phase.need + ' ' + phase.item.plural, VW / 2, 128, ITEM_INFO[id].color, 1, 'center', '#000');
      }
      break;
    }
    case 'terms': {
      prect(ctx, 0, 0, VW, VH, '#100c1c');
      for (let i = 0; i < 40; i++) prect(ctx, (i * 97) % VW, (i * 61) % 140, 1, 1, '#2a2240');
      // documento gigante rolando
      orect(ctx, 112, 8, 160, 132, '#f2efe6', '#000');
      prect(ctx, 112, 8, 160, 14, '#2f5bd6');
      Font.draw(ctx, 'TERMOS DE USO', VW / 2, 12, '#ffffff', 1, 'center');
      const off = Math.floor(t * 18) % 12;
      for (let i = 0; i < 9; i++) {
        const ly = 28 + i * 12 - off;
        if (ly < 26 || ly > 116) continue;
        const w = 120 - ((i * 37) % 50);
        prect(ctx, 122, ly, w, 2, '#9a96a8');
        prect(ctx, 122, ly + 4, w - 30, 1, '#c8c4d4');
      }
      Font.draw(ctx, 'PÁG. ' + (612 + Math.floor(t * 9) % 600) + ' DE 847', VW / 2, 108, '#a01a3a', 1, 'center');
      orect(ctx, 136, 122, 8, 8, '#ffffff', '#14101c');
      if (Math.floor(t * 2) % 2) Font.draw(ctx, 'X', 140, 123, '#14101c', 1, 'center');
      Font.draw(ctx, 'LI E ACEITO', 150, 123, '#14101c');
      break;
    }
    default:
      if (scene && scene.startsWith('hero:')) {
        const c = CHARACTERS.find((h) => h.id === scene.slice(5));
        drawSkyBg(ctx, t, { eye: false });
        prect(ctx, 0, 118, VW, 30, '#0c0718');
        if (c) {
          ctx.globalAlpha = 0.35; pc(ctx, VW / 2, 80, 40, '#ffd040'); ctx.globalAlpha = 1;
          const bob = Math.floor(t * 3) % 2;
          drawHeroBody(ctx, c, VW / 2 - 32, 54 - bob, 64, 0);
          Font.draw(ctx, c.name, VW / 2, 126, '#ffd040', 2, 'center', '#000');
        }
        break;
      }
      prect(ctx, 0, 0, VW, VH, '#0a0818');
  }
}

// caixa de diálogo
function drawDialog(ctx, line, shown, hero, t) {
  const y0 = 148, h = 64;
  orect(ctx, 6, y0, VW - 12, h, 'rgba(12,8,24,0.95)', '#8a7aa8');
  prect(ctx, 6, y0, VW - 12, 1, '#c8b8e8');
  let tx = 14, name = null, ncol = '#ffffff', maxc = 59;
  if (line.who !== 'narr') {
    orect(ctx, 12, y0 + 6, 50, 50, '#1f1a30', '#000');
    if (line.who === 'hero') { drawHeroPortrait(ctx, hero, 13, y0 + 7, 48); name = hero.name; ncol = '#ffd040'; }
    else if (line.who === 'mae') { drawSkyEye(ctx, 37, y0 + 31, t, 18); name = 'M.A.E.'; ncol = '#ff5a7a'; }
    else if (line.who === 'radio') { drawRadio(ctx, 13, y0 + 7, t); name = 'BASE ANALÓGICA'; ncol = '#6aff8a'; }
    tx = 70; maxc = 50;
  }
  if (name) Font.draw(ctx, name, tx, y0 + 6, ncol);
  const lines = Font.wrap(line.t, maxc);
  let left = shown;
  const ly = name ? y0 + 19 : y0 + 10;
  lines.forEach((l, i) => {
    if (left <= 0) return;
    const part = l.slice(0, left);
    left -= l.length + 1;
    Font.draw(ctx, part, tx, ly + i * 10, line.who === 'narr' ? '#d8d0f0' : '#ffffff');
  });
}

function drawRadio(ctx, x, y, t) {
  prect(ctx, x, y, 48, 48, '#1f2a1f');
  orect(ctx, x + 6, y + 18, 36, 24, '#6a4a2a');
  prect(ctx, x + 6, y + 18, 36, 2, '#8a6a3a');
  for (let i = 0; i < 5; i++) prect(ctx, x + 10, y + 23 + i * 3, 14, 1, '#2a1a0a');
  pc(ctx, x + 33, y + 29, 5, '#2a1a0a'); pc(ctx, x + 33, y + 29, 3, '#c0a070');
  pline(ctx, x + 36, y + 18, x + 44, y + 4, '#b0b0b0');
  if (Math.floor(t * 4) % 2) { pring(ctx, x + 44, y + 4, 3, '#6aff8a'); }
  prect(ctx, x + 12, y + 38, 3, 2, Math.floor(t * 6) % 2 ? '#6aff8a' : '#1a4a1a');
}
