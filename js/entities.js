// =====================================================
// Mundo, herói, robôs, chefões, projéteis e efeitos
// =====================================================
const W = {};

function resetWorld() {
  Object.assign(W, {
    level: null, theme: null, phase: null, player: null,
    enemies: [], bullets: [], effects: [], particles: [], texts: [], pickups: [],
    zones: [], hazards: [], boss: null, cam: { x: 0, y: 0 },
    shake: 0, hitstop: 0, flash: 0, flashCol: '#ffffff',
    collected: 0, gateOpen: false, gateLocked: false, bossStarted: false, bossDone: false,
    time: 0, kills: 0, banner: null, msg: null, introT: 0, clearT: -1, deathT: -1,
    ambient: [], hint: 0, dark: 0,
    players: [], atk: null, eid: 0, mpScale: 1, mpBossScale: 1, mp: false, client: false,
  });
}
resetWorld();

// ---------------- colisão ----------------
function solidAt(px, py) {
  const L = W.level;
  const tx = Math.floor(px / T), ty = Math.floor(py / T);
  if (tx < 0 || ty < 0 || tx >= L.w || ty >= L.h) return true;
  const v = L.g[ty * L.w + tx];
  if (v === 1 || v === 2) return true;
  if (v === 3) return !W.gateOpen || W.gateLocked;
  return false;
}
function boxHits(x, y, hw, hh) {
  const x0 = Math.floor((x - hw) / T), x1 = Math.floor((x + hw - 0.001) / T);
  const y0 = Math.floor((y - hh) / T), y1 = Math.floor((y + hh - 0.001) / T);
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++)
      if (solidAt(tx * T + 1, ty * T + 1)) return true;
  return false;
}
function moveBox(e, dx, dy) {
  let blocked = false;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
  const sx = dx / steps, sy = dy / steps;
  for (let i = 0; i < steps; i++) {
    if (sx) { if (!boxHits(e.x + sx, e.y, e.hw, e.hh)) e.x += sx; else blocked = true; }
    if (sy) { if (!boxHits(e.x, e.y + sy, e.hw, e.hh)) e.y += sy; else blocked = true; }
  }
  return blocked;
}

// ---------------- helpers ----------------
function spawnBullet(o) {
  const b = Object.assign({ r: 3, life: 3, dmg: 8, team: 'e', kind: 'orb', pierce: 0, age: 0, stun: 0 }, o);
  if (b.team === 'p') { b.hit = new Set(); b.owner = W.atk || W.player; }
  W.bullets.push(b);
  return b;
}
function ringBullets(x, y, n, speed, off = 0, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * TAU;
    spawnBullet(Object.assign({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed }, o));
  }
}
function aimedSpread(x, y, tx, ty, n, spread, speed, o = {}) {
  const base = Math.atan2(ty - y, tx - x);
  for (let i = 0; i < n; i++) {
    const a = n === 1 ? base : base - spread / 2 + (spread * i) / (n - 1);
    spawnBullet(Object.assign({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed }, o));
  }
}
function particles(x, y, n, cols, spd = 60, life = 0.5, size = 1, grav = 0) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), s = rand(spd * 0.3, spd);
    W.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(life * 0.5, life), col: pick(cols), size, grav });
  }
}
function floatText(x, y, text, col = '#fff') { W.texts.push({ x, y, text: String(text), col, life: 0.8 }); }
function addShake(n) { W.shake = Math.max(W.shake, n); }
function gainEnergy(n) { const p = W.atk || W.player; if (p && !p.special) p.energy = Math.min(100, p.energy + n * (p.energyMul || 1)); }
function alivePlayers() { return (W.players && W.players.length ? W.players : [W.player]).filter((p) => p && !p.dead); }
function nearestPlayer(x, y) {
  let best = null, bd = 1e9;
  for (const p of alivePlayers()) { const d = dist(x, y, p.x, p.y); if (d < bd) { bd = d; best = p; } }
  return best || W.player;
}
// algum herói dentro do cone de visão (câmeras)?
function playerInCone(x, y, ang, half, len) {
  for (const p of alivePlayers()) {
    const dx = p.x - x, dy = p.y - 3 - y, d = Math.hypot(dx, dy);
    if (d < len && Math.abs(angDiff(Math.atan2(dy, dx), ang)) < half) return p;
  }
  return null;
}
function targets() {
  const list = W.enemies.filter((e) => !e.dead);
  if (W.boss && W.boss.active && W.boss.dying <= 0) list.push(W.boss);
  return list;
}
function banner(who, text, t = 4, col = '#ff5a7a') { W.banner = { who, text, t, max: t, col }; }

// ---------------- dano ----------------
// src = 'contact' quando o robô encosta no herói
function damagePlayer(dmg, src, p = W.player) {
  if (!p || p.dead || p.invuln > 0 || W.bossDone || W.introT > 0) return false;
  if (src === 'contact' && p.melee) {
    // quem luta corpo a corpo bloqueia o encostão se estiver golpeando
    if (p.guardT > 0) {
      floatText(p.x, p.y - 18, 'BLOQUEOU!', '#40f0ff');
      particles(p.x + Math.cos(p.facing) * 8, p.y - 4, 6, ['#40f0ff', '#ffffff'], 60, 0.3);
      Sound.play('block');
      p.invuln = 0.3;
      return false;
    }
    dmg *= 0.6;
  }
  dmg = Math.max(1, Math.round(dmg * (p.armor || 1)));
  p.hp -= dmg;
  p.invuln = 0.9; p.hurtFlash = 0.2;
  addShake(4); W.hitstop = 0.05;
  Sound.play('hurt');
  particles(p.x, p.y - 4, 10, ['#ff4040', '#ffb0b0'], 70, 0.4);
  floatText(p.x, p.y - 16, '-' + dmg, '#ff5050');
  if (p.hp <= 0) {
    p.hp = 0; p.dead = true;
    particles(p.x, p.y - 4, 40, ['#ff4040', '#ffd040', '#ffffff'], 120, 1.0);
    Sound.play('explode');
    if (!alivePlayers().length) {
      // todos caíram: fim de jogo
      W.deathT = 1.8; Sound.stopMusic();
      setTimeout(() => Sound.play('lose'), 600);
    } else {
      // multijogador: volta depois de 10 segundos, perto de um colega
      p.reviveT = 10;
      floatText(p.x, p.y - 24, 'VOLTA EM 10 SEGUNDOS', '#ffd040');
    }
  }
  return true;
}
function hitTarget(t, dmg, ang, kb = 100, stun = 0) {
  // todo dano em robôs vem de um herói: aplica o bônus dele
  const atk = W.atk || W.player;
  if (atk && atk.power) dmg = Math.round(dmg * atk.power);
  if (t.isBoss) damageBoss(t, dmg, stun);
  else damageEnemy(t, dmg, ang, kb, stun);
}
function damageEnemy(e, dmg, ang, kb, stun) {
  if (e.dead) return;
  e.hp -= dmg; e.flash = 0.1; e.aggro = true;
  if (!e.def.static) { e.kbx = Math.cos(ang) * kb; e.kby = Math.sin(ang) * kb; }
  if (stun) e.stun = Math.max(e.stun, stun);
  gainEnergy(3);
  floatText(e.x + rand(-3, 3), e.y - 14, Math.round(dmg));
  particles(e.x, e.y - 2, 5, ['#ffd040', '#ffffff', '#9aa0b0'], 60, 0.3);
  Sound.play('hit');
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  if (e.dead) return;
  e.dead = true; W.kills++;
  particles(e.x, e.y - 2, 18, ['#ff9a30', '#ffd040', '#888888', '#444444'], 90, 0.6);
  W.effects.push({ kind: 'boom', x: e.x, y: e.y - 2, r: 10, life: 0.3, max: 0.3 });
  addShake(2); Sound.play('edie');
  if (!W.bossStarted && Math.random() < 0.13) W.pickups.push({ kind: 'health', x: e.x, y: e.y, t: 0 });
}
function damageBoss(b, dmg, stun) {
  if (b.dying > 0 || !b.active) return;
  if (b.air && b.h > 12) return; // no ar não toma dano
  if (b.shield) {
    if (Math.random() < 0.3) floatText(b.x + rand(-10, 10), b.y - b.r - 8, 'ESCUDO!', '#40f0ff');
    particles(b.x + rand(-b.r, b.r), b.y + rand(-b.r, b.r), 2, ['#40f0ff'], 40, 0.2);
    return;
  }
  b.hp -= dmg; b.flash = 0.08;
  // chefões só ficam atordoados com especiais, e com intervalo mínimo
  if (stun >= 1 && !(b.stunImmune > b.t)) { b.stun = Math.max(b.stun, stun); b.stunImmune = b.t + stun + 4; }
  gainEnergy(2);
  floatText(b.x + rand(-8, 8), b.y - b.r - 6, Math.round(dmg), '#ffe070');
  particles(b.x + rand(-6, 6), b.y + rand(-6, 6), 4, ['#ffd040', '#ffffff'], 70, 0.3);
  Sound.play('hit');
  const d = b.def;
  if (b.hp < b.maxhp * 0.5 && !b.said.half) { b.said.half = true; banner(d.name, d.half); }
  if (d.quarter && b.hp < b.maxhp * 0.25 && !b.said.q) { b.said.q = true; banner(d.name, d.quarter); }
  if (b.hp <= 0) {
    b.hp = 0; b.dying = 2.8;
    W.bullets = W.bullets.filter((x) => x.team === 'p');
    W.hazards = []; b.lasers = []; b.beam = null; W.dark = 0;
    for (const e of W.enemies) if (!e.dead) killEnemy(e);
    banner(d.name, d.death, 4);
    Sound.stopMusic(); Sound.play('bigexplode');
  }
}

// ---------------- HERÓI ----------------
// Força do herói: um bônus pequeno por nível (número do setor) + os atributos
// que o jogador escolhe depois de cada fase (upg = { dano, vida, vel, ritmo, esp, def }).
function heroStats(lvl, upg = {}) {
  return {
    power: (1 + 0.08 * (lvl - 1)) * (1 + 0.2 * (upg.dano || 0)),
    life: (1 + 0.05 * (lvl - 1)) * (1 + 0.2 * (upg.vida || 0)),
    speed: 1 + 0.08 * (upg.vel || 0),
    rate: 1 / (1 + 0.15 * (upg.ritmo || 0)),
    energy: 1 + 0.35 * (upg.esp || 0),
    armor: Math.max(0.55, 1 - 0.12 * (upg.def || 0)),
  };
}
const MELEE_WEAPONS = ['sword', 'spear', 'pan', 'lasso'];

function makePlayer(ch, x, y, lvl = 1, upg = {}) {
  const st = heroStats(lvl, upg);
  const maxhp = Math.round(ch.hp * st.life);
  return {
    ch, x, y, hw: 5, hh: 5, r: 6, hp: maxhp, maxhp, energy: 30, lvl, upg,
    power: st.power, speedMul: st.speed, rate: st.rate, energyMul: st.energy, armor: st.armor,
    melee: MELEE_WEAPONS.includes(ch.weapon), guardT: 0,
    facing: 0, flip: false, atkCd: 0, atkT: 0, atkAng: 0, dashT: 0, dashCd: 0, dashDx: 1, dashDy: 0,
    invuln: 0, special: null, walkT: 0, moving: false, dead: false, hurtFlash: 0, extX: 0, extY: 0, spinA: 0,
  };
}

function aimAngle(p, cone = 0.5) {
  let best = null, bd = 230;
  for (const t of targets()) {
    const dx = t.x - p.x, dy = t.y - (p.y - 3);
    const d = Math.hypot(dx, dy);
    if (d > bd) continue;
    if (Math.abs(angDiff(Math.atan2(dy, dx), p.facing)) > cone) continue;
    bd = d; best = t;
  }
  return best ? Math.atan2(best.y - (p.y - 3), best.x - p.x) : p.facing;
}

function revivePlayer(p) {
  const ally = alivePlayers().find((q) => q !== p);
  if (ally) { p.x = ally.x; p.y = ally.y; }
  p.dead = false; p.hp = Math.round(p.maxhp * 0.5); p.invuln = 2; p.reviveT = 0;
  particles(p.x, p.y - 4, 20, ['#6aff8a', '#ffffff'], 70, 0.6);
  floatText(p.x, p.y - 20, 'DE VOLTA!', '#6aff8a');
  Sound.play('heal');
}

function updatePlayer(p, dt) {
  if (p.dead) {
    if (p.reviveT > 0) { p.reviveT -= dt; if (p.reviveT <= 0 && alivePlayers().length) revivePlayer(p); }
    return;
  }
  const inp = p.inp || Input;
  p.atkCd -= dt; p.atkT = Math.max(0, p.atkT - dt); p.dashCd -= dt; p.invuln -= dt; p.hurtFlash -= dt; p.guardT -= dt;
  let ix = (inp.down('right') ? 1 : 0) - (inp.down('left') ? 1 : 0);
  let iy = (inp.down('down') ? 1 : 0) - (inp.down('up') ? 1 : 0);
  if (ix || iy) {
    const l = Math.hypot(ix, iy); ix /= l; iy /= l;
    p.facing = Math.atan2(iy, ix);
    if (ix < -0.1) p.flip = true; else if (ix > 0.1) p.flip = false;
    p.moving = true;
  } else p.moving = false;

  let lock = false;
  if (p.special) lock = updateSpecial(p, dt);

  if (inp.pressed('dash') && p.dashCd <= 0 && !lock) {
    p.dashT = 0.16; p.dashCd = 0.55;
    if (p.moving) { p.dashDx = ix; p.dashDy = iy; } else { p.dashDx = Math.cos(p.facing); p.dashDy = Math.sin(p.facing); }
    p.invuln = Math.max(p.invuln, 0.22);
    Sound.play('dash');
  }
  let slow = 1;
  for (const z of W.zones) if (dist(p.x, p.y, z.x, z.y) < z.r) slow = 0.5;
  const spd = p.ch.speed * (p.speedMul || 1) * slow * (p.special && p.special.kind === 'spin' ? 1.2 : 1);
  if (p.dashT > 0) {
    p.dashT -= dt;
    moveBox(p, p.dashDx * 290 * dt, p.dashDy * 290 * dt);
    if (Math.random() < 0.6) W.particles.push({ x: p.x + rand(-3, 3), y: p.y + rand(-6, 4), vx: 0, vy: 0, life: 0.25, col: '#a0d0ff', size: 2, grav: 0 });
  } else if (!lock) {
    moveBox(p, ix * spd * dt, iy * spd * dt);
  }
  if (p.extX || p.extY) { moveBox(p, p.extX * dt, p.extY * dt); p.extX = 0; p.extY = 0; }
  if (p.moving) p.walkT += dt;

  if (inp.down('attack') && p.atkCd <= 0 && !p.special && p.dashT <= 0) doAttack(p);
  if (inp.pressed('special') && p.energy >= 100 && !p.special) doSpecial(p);
  if (!p.special) p.energy = Math.min(100, p.energy + dt * 2 * (p.energyMul || 1));
}

function meleeArc(p, ang, range, half, dmg, kb, stun = 0.25) {
  const ox = p.x, oy = p.y - 3; let n = 0;
  for (const t of targets()) {
    const dx = t.x - ox, dy = t.y - oy, d = Math.hypot(dx, dy);
    if (d < range + t.r && (d < 10 || Math.abs(angDiff(Math.atan2(dy, dx), ang)) < half)) { hitTarget(t, dmg, Math.atan2(dy, dx), kb, stun); n++; }
  }
  return n;
}
function meleeLine(p, ang, len, width, dmg, kb, stun = 0.25) {
  const ox = p.x, oy = p.y - 3, ux = Math.cos(ang), uy = Math.sin(ang); let n = 0;
  for (const t of targets()) {
    const dx = t.x - ox, dy = t.y - oy;
    const proj = dx * ux + dy * uy, perp = Math.abs(-dx * uy + dy * ux);
    if (proj > -6 && proj < len + t.r && perp < width + t.r) { hitTarget(t, dmg, ang, kb, stun); n++; }
  }
  return n;
}
function meleeCircle(cx, cy, rad, dmg, kb, stun = 0, hitSet = null) {
  let n = 0;
  for (const t of targets()) {
    if (hitSet && hitSet.has(t)) continue;
    const dx = t.x - cx, dy = t.y - cy;
    if (Math.hypot(dx, dy) < rad + t.r) { hitTarget(t, dmg, Math.atan2(dy, dx), kb, stun); if (hitSet) hitSet.add(t); n++; }
  }
  return n;
}

function doAttack(p) {
  const c = p.ch;
  p.atkCd = c.cd * (p.rate || 1); p.atkT = 0.18; p.atkAng = p.facing;
  // postura de defesa durante o golpe (armas lentas defendem por mais tempo)
  if (p.melee) p.guardT = clamp(c.cd * (p.rate || 1), 0.35, 0.55);
  const ca = Math.cos(p.facing), sa = Math.sin(p.facing);
  switch (c.weapon) {
    case 'bow': {
      const a = aimAngle(p, 0.5); p.atkAng = a;
      spawnBullet({ x: p.x + Math.cos(a) * 6, y: p.y - 3 + Math.sin(a) * 6, vx: Math.cos(a) * 280, vy: Math.sin(a) * 280, team: 'p', dmg: c.dmg, r: 3, life: 0.75, kind: 'arrow' });
      Sound.play('arrow');
      break;
    }
    case 'sword':
      meleeArc(p, p.facing, 30, 1.3, c.dmg, 150);
      W.effects.push({ kind: 'slash', x: p.x, y: p.y - 3, a: p.facing, r: 24, life: 0.14, max: 0.14, col: '#ffffff' });
      Sound.play('slash');
      break;
    case 'spear':
      meleeLine(p, p.facing, 46, 7, c.dmg, 180);
      W.effects.push({ kind: 'thrust', x: p.x, y: p.y - 3, a: p.facing, r: 46, life: 0.14, max: 0.14 });
      moveBox(p, ca * 3, sa * 3);
      Sound.play('thrust');
      break;
    case 'pan': {
      const cx = p.x + ca * 15, cy = p.y - 3 + sa * 15;
      if (meleeCircle(cx, cy, 18, c.dmg, 300, 0.35) > 0) addShake(3);
      W.effects.push({ kind: 'ring', x: cx, y: cy, r: 4, r1: 16, life: 0.18, max: 0.18, col: '#ffe070' });
      Sound.play('bonk');
      break;
    }
    case 'lasso': {
      // chicotada longa: acerta em linha e PUXA os robôs para perto
      const a = aimAngle(p, 0.35); p.atkAng = a;
      const ox = p.x, oy = p.y - 3, ux = Math.cos(a), uy = Math.sin(a);
      let hitAny = false;
      for (const t of targets()) {
        const dx = t.x - ox, dy = t.y - oy;
        const proj = dx * ux + dy * uy, perp = Math.abs(-dx * uy + dy * ux);
        if (proj > -4 && proj < 54 + t.r && perp < 7 + t.r) {
          hitTarget(t, c.dmg, Math.atan2(-dy, -dx), proj > 22 ? 150 : 30, 0.35);
          hitAny = true;
        }
      }
      W.effects.push({ kind: 'lasso', x: ox, y: oy, a, r: 54, life: 0.2, max: 0.2 });
      if (hitAny) addShake(1);
      Sound.play('whip');
      break;
    }
    case 'emp': {
      const a = aimAngle(p, 0.5); p.atkAng = a;
      spawnBullet({ x: p.x + Math.cos(a) * 8, y: p.y - 3 + Math.sin(a) * 8, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, team: 'p', dmg: c.dmg, r: 4, life: 0.9, kind: 'emp', stun: 0.6, pierce: 1 });
      Sound.play('emp');
      break;
    }
  }
}

function doSpecial(p) {
  p.energy = 0;
  Sound.play('special');
  W.flash = 0.12; W.flashCol = '#ffffff';
  floatText(p.x, p.y - 22, p.ch.special + '!', '#ffd040');
  switch (p.ch.weapon) {
    case 'bow': p.special = { kind: 'rain', waves: 3, next: 0 }; break;
    case 'sword': p.special = { kind: 'spin', t: 1.6, tick: 0 }; p.invuln = Math.max(p.invuln, 1.6); break;
    case 'spear': p.special = { kind: 'charge', t: 0.42, ang: p.facing, hit: new Set() }; p.invuln = Math.max(p.invuln, 0.6); break;
    case 'pan': p.special = { kind: 'quake', t: 0.5, r: 0, hit: new Set() }; addShake(9); p.invuln = Math.max(p.invuln, 0.5); break;
    case 'lasso': p.special = { kind: 'lassoSpin', t: 1.4, tick: 0 }; p.invuln = Math.max(p.invuln, 1.5); break;
    case 'emp': {
      W.flashCol = '#40f0ff'; W.flash = 0.3;
      for (const t of targets()) {
        if (dist(p.x, p.y, t.x, t.y) < 260) hitTarget(t, t.isBoss ? 45 : 25, 0, 0, t.isBoss ? 1.5 : 3.2);
      }
      W.bullets = W.bullets.filter((b) => b.team === 'p');
      W.effects.push({ kind: 'ring', x: p.x, y: p.y - 3, r: 6, r1: 200, life: 0.45, max: 0.45, col: '#40f0ff' });
      addShake(5);
      break;
    }
  }
}

// retorna true se o especial impede o movimento normal
function updateSpecial(p, dt) {
  const s = p.special;
  const c = p.ch;
  switch (s.kind) {
    case 'rain':
      s.next -= dt;
      if (s.next <= 0) {
        const volley = { boss: 0 }; // cada leva de flechas acerta o chefão no máximo 3 vezes
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU + s.waves * 0.13;
          spawnBullet({ x: p.x, y: p.y - 3, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, team: 'p', dmg: c.dmg + 4, r: 3, life: 0.7, kind: 'arrow', pierce: 1, volley });
        }
        Sound.play('arrow');
        s.waves--; s.next = 0.16;
        if (s.waves <= 0) p.special = null;
      }
      return false;
    case 'spin':
      s.t -= dt; s.tick -= dt; p.spinA += dt * 25;
      if (s.tick <= 0) {
        s.tick = 0.1;
        meleeCircle(p.x, p.y - 3, 30, 11, 90);
        W.effects.push({ kind: 'ring', x: p.x, y: p.y - 3, r: 26, r1: 31, life: 0.1, max: 0.1, col: '#ffffff' });
        Sound.play('slash');
      }
      if (s.t <= 0) p.special = null;
      return false;
    case 'charge': {
      s.t -= dt;
      moveBox(p, Math.cos(s.ang) * 380 * dt, Math.sin(s.ang) * 380 * dt);
      meleeCircle(p.x, p.y - 3, 16, 45, 260, 0.3, s.hit);
      W.particles.push({ x: p.x, y: p.y - 3, vx: 0, vy: 0, life: 0.3, col: '#e0b53a', size: 3, grav: 0 });
      if (s.t <= 0) p.special = null;
      return true;
    }
    case 'lassoSpin': {
      s.t -= dt; s.tick -= dt; p.spinA += dt * 14;
      if (s.tick <= 0) {
        s.tick = 0.15;
        // puxa e machuca tudo que estiver no raio do laço
        for (const t of targets()) {
          const dx = t.x - p.x, dy = t.y - (p.y - 3), d = Math.hypot(dx, dy);
          if (d < 64 + t.r) hitTarget(t, 9, Math.atan2(-dy, -dx), d > 20 ? 120 : 0);
        }
        Sound.play('whip');
      }
      if (s.t <= 0) {
        // nó final: amarra (atordoa) todos por perto
        for (const t of targets()) {
          const dx = t.x - p.x, dy = t.y - (p.y - 3);
          if (Math.hypot(dx, dy) < 72 + t.r) hitTarget(t, 30, Math.atan2(dy, dx), 40, t.isBoss ? 1.5 : 2.5);
        }
        W.effects.push({ kind: 'ring', x: p.x, y: p.y - 3, r: 10, r1: 72, life: 0.3, max: 0.3, col: '#c8a060' });
        addShake(6);
        p.special = null;
      }
      return false;
    }
    case 'quake':
      s.t -= dt;
      s.r = ((0.5 - s.t) / 0.5) * 95;
      meleeCircle(p.x, p.y, s.r, 45, 220, 1.5, s.hit);
      if (Math.random() < 0.8) particles(p.x + rand(-s.r, s.r), p.y + rand(-s.r / 2, s.r / 2), 1, ['#8a6a4a', '#b09070'], 30, 0.4);
      W.effects.push({ kind: 'ring', x: p.x, y: p.y, r: s.r, r1: s.r + 2, life: 0.06, max: 0.06, col: '#ffe070' });
      if (s.t <= 0) p.special = null;
      return true;
  }
  return false;
}

// ---------------- ROBÔS ----------------
function makeEnemy(type, x, y) {
  const d = ENEMY_TYPES[type];
  // a cada setor os robôs ficam mais fortes (vida +18%, dano +10%) e atiram mais
  const lv = W.phase ? W.phase.num - 1 : 0;
  const m = (1 + 0.18 * lv) * (W.mpScale || 1);
  return {
    id: ++W.eid, type, def: d, x, y, hw: d.hw, hh: d.hh, r: d.r,
    hp: Math.round(d.hp * m), maxhp: Math.round(d.hp * m), dmg: Math.round(d.dmg * (1 + 0.10 * lv)), rate: Math.max(0.7, 1 - 0.07 * lv), touchCd: 0, lv,
    flash: 0, stun: 0, kbx: 0, kby: 0, aggro: false, anim: rand(0, 1), state: 'idle', st: 0,
    dead: false, shootT: rand(0.8, 2.2), cool: rand(1, 2), aim: 0, ha: 0,
  };
}

function updateEnemy(e, dt) {
  e.anim += dt;
  if (e.flash > 0) e.flash -= dt;
  if (e.kbx || e.kby) {
    moveBox(e, e.kbx * dt, e.kby * dt);
    const k = Math.max(0, 1 - dt * 10);
    e.kbx *= k; e.kby *= k;
    if (Math.abs(e.kbx) + Math.abs(e.kby) < 3) { e.kbx = 0; e.kby = 0; }
  }
  e.touchCd -= dt;
  if (e.stun > 0) { e.stun -= dt; return; }
  if (e.type === 'camera') { updateSecurityCam(e, dt); return; }
  const p = nearestPlayer(e.x, e.y);
  const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
  if (!e.aggro && d < 150 && !p.dead) e.aggro = true;
  if (e.aggro && d > 330) e.aggro = false;
  if (!e.aggro || p.dead) return;
  const ux = dx / d, uy = dy / d, spd = e.def.speed;
  switch (e.type) {
    case 'roller': {
      const a = Math.atan2(dy, dx) + Math.sin(e.anim * 5) * 0.5;
      moveBox(e, Math.cos(a) * spd * dt, Math.sin(a) * spd * dt);
      break;
    }
    case 'spider':
      e.st -= dt;
      if (e.st <= 0) { e.st = rand(0.25, 0.55); e.ha = Math.atan2(dy, dx) + rand(-0.9, 0.9); }
      moveBox(e, Math.cos(e.ha) * spd * dt, Math.sin(e.ha) * spd * dt);
      break;
    case 'drone': {
      let mx = 0, my = 0;
      if (d > 95) { mx = ux; my = uy; } else if (d < 65) { mx = -ux; my = -uy; }
      const s = Math.sin(e.anim * 1.3) > 0 ? 1 : -1;
      mx += -uy * 0.6 * s; my += ux * 0.6 * s;
      moveBox(e, mx * spd * dt, my * spd * dt);
      e.shootT -= dt;
      if (e.shootT <= 0 && d < 200) {
        e.shootT = rand(2.0, 2.9) * e.rate;
        aimedSpread(e.x, e.y - 8, p.x, p.y - 3, 1, 0, 95, { dmg: e.dmg, kind: 'orb' });
        Sound.play('eshoot');
      }
      break;
    }
    case 'walker':
      if (e.state === 'charge') {
        e.st -= dt;
        const blocked = moveBox(e, e.cx * 160 * dt, e.cy * 160 * dt);
        if (e.st <= 0 || blocked) { e.state = 'idle'; e.cool = rand(2.6, 3.6); }
      } else if (e.state === 'wind') {
        e.st -= dt;
        if (e.st <= 0) { e.state = 'charge'; e.st = 0.45; }
      } else {
        moveBox(e, ux * spd * dt, uy * spd * dt);
        e.cool -= dt;
        if (e.cool <= 0 && d < 110) { e.state = 'wind'; e.st = 0.45; e.cx = ux; e.cy = uy; }
      }
      break;
    case 'lamp':
      // lâmpada inteligente: flutua perto e "pisca", soltando um anel de luz
      if (e.state === 'charge') {
        e.st -= dt;
        if (e.st <= 0) {
          e.state = 'idle';
          ringBullets(e.x, e.y - 9, 8 + (e.lv >= 2 ? 2 : 0), 70, e.anim, { dmg: e.dmg, kind: 'light', col: LIGHT_COLS[Math.floor(e.anim * 6) % 4] });
          if (d < 55) { W.flash = 0.12; W.flashCol = '#fff6c0'; }
          Sound.play('zap');
          e.shootT = rand(2.6, 3.4) * e.rate;
        }
      } else {
        let mx = 0, my = 0;
        if (d > 85) { mx = ux; my = uy; } else if (d < 50) { mx = -ux; my = -uy; }
        mx += Math.cos(e.anim * 1.7) * 0.5; my += Math.sin(e.anim * 1.3) * 0.5;
        moveBox(e, mx * spd * dt, my * spd * dt);
        e.shootT -= dt;
        if (e.shootT <= 0 && d < 180) { e.state = 'charge'; e.st = 0.6; }
      }
      break;
    case 'bomber': {
      // fica sobre o herói e solta bombas onde ele está
      const tx = p.x, ty = p.y - 34, ddx = tx - e.x, ddy = ty - e.y, dd = Math.hypot(ddx, ddy) || 1;
      if (dd > 6) moveBox(e, (ddx / dd) * spd * dt, (ddy / dd) * spd * dt);
      e.shootT -= dt;
      if (e.shootT <= 0 && d < 170) {
        e.shootT = rand(2.6, 3.4) * e.rate;
        W.hazards.push({ x: p.x, y: p.y, r: 18, t: 0.9, max: 0.9, dmg: e.dmg + 4, ring: 0, col: '#ff8a20' });
        Sound.play('warn');
      }
      break;
    }
    case 'node':
      // nó de dados: protege a M.A.E. e solta anéis lentos
      e.shootT -= dt;
      if (e.shootT <= 0) {
        e.shootT = 2.6;
        ringBullets(e.x, e.y - 6, 8, 60, e.anim, { dmg: e.dmg, kind: 'orb' });
        Sound.play('eshoot');
      }
      break;
    case 'turret':
      e.aim = Math.atan2(dy, dx);
      e.shootT -= dt;
      if (e.shootT <= 0 && d < 200) {
        e.shootT = 2.7 * e.rate;
        aimedSpread(e.x, e.y - 5, p.x, p.y - 3, 3, 0.5, 95, { dmg: e.dmg, kind: 'bolt' });
        Sound.play('eshoot');
      }
      break;
    case 'popup': {
      moveBox(e, (ux * 0.7 + Math.cos(e.anim * 2) * 0.5) * spd * dt, (uy * 0.7 + Math.sin(e.anim * 2) * 0.5) * spd * dt);
      e.shootT -= dt;
      if (e.shootT <= 0 && d < 220) {
        e.shootT = rand(2.6, 3.4) * e.rate;
        ringBullets(e.x, e.y - 6, 6, 60, e.anim, { dmg: e.dmg, kind: 'ad' });
        Sound.play('eshoot');
      }
      break;
    }
  }
  // encostão: com intervalo, e o robô recua depois de encostar
  if (!e.def.static && d < e.r + 5 && e.touchCd <= 0) {
    e.touchCd = damagePlayer(e.dmg, 'contact', p) ? 0.9 : 0.4;
    e.kbx = -ux * 120; e.kby = -uy * 120;
    if (e.state === 'charge') { e.state = 'idle'; e.cool = rand(2.6, 3.6); }
  }
}

function updateSecurityCam(e, dt) {
  if (e.ca === undefined) { e.ca = rand(0, TAU); e.dir = Math.random() < 0.5 ? 1 : -1; }
  e.anim += 0;
  if (e.state === 'alarm') {
    e.st -= dt;
    const q = e.seen;
    if (q) e.ca += clamp(angDiff(Math.atan2(q.y - 3 - e.y, q.x - e.x), e.ca), -3 * dt, 3 * dt);
    if (e.st <= 0) {
      e.state = 'cool'; e.st = 2.2 * e.rate;
      if (q && !q.dead) { aimedSpread(e.x, e.y - 8, q.x, q.y - 3, 3, 0.25, 130, { dmg: e.dmg, kind: 'orb' }); Sound.play('eshoot'); }
    }
  } else {
    if (e.state === 'cool') { e.st -= dt; if (e.st <= 0) e.state = 'idle'; }
    e.ca += 0.75 * e.dir * dt;
    if (e.state === 'idle') {
      const q = playerInCone(e.x, e.y - 6, e.ca, 0.38, 115);
      if (q) {
        e.state = 'alarm'; e.st = 0.5; e.seen = q;
        floatText(e.x, e.y - 22, 'ROSTO RECONHECIDO!', '#ff3a5a');
        Sound.play('alarm');
        for (const o of W.enemies) if (o !== e && dist(o.x, o.y, e.x, e.y) < 170) o.aggro = true;
      }
    }
  }
  e.alarm = e.state === 'alarm';
}

function separateEnemies() {
  const es = W.enemies;
  for (let i = 0; i < es.length; i++) {
    const a = es[i];
    if (!a.aggro) continue;
    for (let j = i + 1; j < es.length; j++) {
      const b = es[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
      if (d > 0.01 && d < m) {
        const push = (m - d) / 2, ux = dx / d, uy = dy / d;
        if (!a.def.static) moveBox(a, -ux * push, -uy * push);
        if (!b.def.static) moveBox(b, ux * push, uy * push);
      }
    }
  }
}

// ---------------- CHEFÕES ----------------
function makeBoss(kind) {
  const def = BOSSES[kind];
  const A = W.level.arena;
  const cx = ((A.x0 + A.x1 + 1) / 2) * T, cy = ((A.y0 + A.y1 + 1) / 2) * T;
  const b = {
    isBoss: true, kind, def, x: cx + 50, y: cy, r: def.r, hw: def.r * 0.7, hh: def.r * 0.55,
    hp: Math.round(def.hp * (W.mpBossScale || 1)), maxhp: Math.round(def.hp * (W.mpBossScale || 1)), state: 'idle', st: 1.2, sub: 0, cnt: 0, q: 0, t: 0, anim: 0,
    flash: 0, stun: 0, spin: 0, dying: 0, said: {}, active: false, h: 0, air: false, lasers: [], look: Math.PI,
  };
  if (kind === 'mae' || kind === 'eye360') { b.x = cx + 20; b.y = A.y0 * T + T * 4; }
  return b;
}
function bossNext(b, list) { const s = list[b.q % list.length]; b.q++; return s; }
function arenaRandom(margin = 2) {
  const A = W.level.arena;
  return { x: (A.x0 + margin + Math.random() * (A.x1 - A.x0 - margin * 2 + 1)) * T, y: (A.y0 + margin + Math.random() * (A.y1 - A.y0 - margin * 2 + 1)) * T };
}
function spawnNear(b, type, n, cap = 7) {
  for (let i = 0; i < n && W.enemies.length < cap; i++) {
    const a = rand(0, TAU);
    const e = makeEnemy(type, b.x + Math.cos(a) * (b.r + 12), b.y + Math.sin(a) * (b.r + 12));
    if (boxHits(e.x, e.y, e.hw, e.hh)) { e.x = b.x; e.y = b.y + b.r + 8; if (boxHits(e.x, e.y, e.hw, e.hh)) continue; }
    e.touchCd = 0.6;
    e.aggro = true;
    W.enemies.push(e);
    particles(e.x, e.y, 8, ['#40f0ff', '#ffffff'], 50, 0.4);
  }
}

function updateBoss(b, dt) {
  b.t += dt; b.anim += dt;
  if (b.flash > 0) b.flash -= dt;
  if (b.dying > 0) {
    b.dying -= dt;
    if (Math.random() < 0.35) {
      const ex = b.x + rand(-b.r, b.r), ey = b.y + rand(-b.r, b.r);
      W.effects.push({ kind: 'boom', x: ex, y: ey, r: rand(8, 16), life: 0.35, max: 0.35 });
      particles(ex, ey, 8, ['#ff9a30', '#ffd040', '#ffffff'], 80, 0.5);
      addShake(4);
      if (Math.random() < 0.3) Sound.play('explode');
    }
    if (b.dying <= 0) {
      particles(b.x, b.y, 80, ['#ff9a30', '#ffd040', '#ffffff', '#ff4060'], 160, 1.2, 2);
      W.effects.push({ kind: 'boom', x: b.x, y: b.y, r: 40, life: 0.6, max: 0.6 });
      W.flash = 0.4; W.flashCol = '#ffffff';
      addShake(12);
      Sound.play('bigexplode');
      W.boss = null; W.bossDone = true; W.clearT = 2.2;
      setTimeout(() => Sound.play('win'), 700);
    }
    return;
  }
  if (!b.active) return;
  if (b.stun > 0) { b.stun -= dt; return; }
  BOSS_AI[b.kind](b, dt);
  pushPlayersOutOfBoss(b);
  for (const p of alivePlayers()) {
    if (!b.air && dist(p.x, p.y - 3, b.x, b.y) < b.r + 4 && !(p.bossTouch > b.t)) {
      p.bossTouch = b.t + (damagePlayer(b.def.contact, 'contact', p) ? 0.8 : 0.3);
    }
  }
}

// o corpo do chefão é sólido: o herói não consegue entrar nele (nem com especial)
function pushPlayersOutOfBoss(b) {
  if (b.air || b.dying > 0) return;
  for (const p of alivePlayers()) {
    const min = b.r + 5;
    let dx = p.x - b.x, dy = (p.y - 3) - b.y, d = Math.hypot(dx, dy);
    if (d >= min) continue;
    if (d < 0.01) { dx = Math.cos(p.facing + Math.PI) || -1; dy = Math.sin(p.facing + Math.PI) || 0; d = 1; }
    const k = (min - d) / d;
    moveBox(p, dx * k, dy * k);
    // preso contra a parede: tenta pelo outro lado
    if (Math.hypot(p.x - b.x, (p.y - 3) - b.y) < min - 2) moveBox(p, -dx * k * 2, dy * k);
  }
}

const BOSS_AI = {
  // ---- ASPIRADOR SUPREMO ----
  vacuum(b, dt) {
    const p = nearestPlayer(b.x, b.y), en = b.hp < b.maxhp * 0.5;
    const a = Math.atan2(p.y - b.y, p.x - b.x);
    b.st -= dt; b.sub -= dt; b.shx = 0;
    switch (b.state) {
      case 'idle': {
        const sp = en ? 52 : 38;
        moveBox(b, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt);
        if (b.st <= 0) {
          const s = bossNext(b, ['dash', 'suck', 'dash', 'spawn', 'dash', 'suck']);
          if (s === 'dash') { b.state = 'tele'; b.st = 0.7; b.da = a; Sound.play('warn'); }
          else if (s === 'suck') { b.state = 'suck'; b.st = 3; Sound.play('suck'); }
          else { spawnNear(b, 'roller', en ? 3 : 2, 6); b.st = 1.2; }
        }
        break;
      }
      case 'tele':
        b.shx = rand(-1.5, 1.5);
        b.da = Math.atan2(p.y - b.y, p.x - b.x);
        if (b.st <= 0) { b.state = 'dash'; b.st = 1.3; }
        break;
      case 'dash': {
        const sp = en ? 310 : 245;
        const hit = moveBox(b, Math.cos(b.da) * sp * dt, Math.sin(b.da) * sp * dt);
        W.particles.push({ x: b.x + rand(-8, 8), y: b.y + 8, vx: 0, vy: 0, life: 0.3, col: '#8a8070', size: 2, grav: 0 });
        if (hit || b.st <= 0) {
          if (hit) {
            addShake(6); Sound.play('explode');
            ringBullets(b.x, b.y, en ? 14 : 10, 80, rand(0, 1), { kind: 'dust', dmg: 9 });
          }
          if (en && b.cnt < 1) { b.cnt++; b.state = 'tele'; b.st = 0.45; Sound.play('warn'); }
          else { b.cnt = 0; b.state = 'idle'; b.st = 1.6; }
        }
        break;
      }
      case 'suck': {
        const d = dist(p.x, p.y, b.x, b.y) || 1;
        p.extX = ((b.x - p.x) / d) * (en ? 62 : 52);
        p.extY = ((b.y - p.y) / d) * (en ? 62 : 52);
        if (b.sub <= 0) {
          b.sub = 0.13; b.spin += 0.55;
          for (let k = 0; k < 2; k++) {
            const aa = b.spin + k * Math.PI;
            spawnBullet({ x: b.x, y: b.y, vx: Math.cos(aa) * 75, vy: Math.sin(aa) * 75, kind: 'dust', dmg: 8 });
          }
        }
        const pa = rand(0, TAU);
        W.particles.push({ x: b.x + Math.cos(pa) * 70, y: b.y + Math.sin(pa) * 70, vx: -Math.cos(pa) * 110, vy: -Math.sin(pa) * 110, life: 0.6, col: '#b5ab98', size: 1, grav: 0 });
        if (b.st <= 0) { b.state = 'idle'; b.st = 1.4; }
        break;
      }
    }
  },
  // ---- BRAÇO-MOR ----
  arm(b, dt) {
    const p = nearestPlayer(b.x, b.y), en = b.hp < b.maxhp * 0.5;
    b.st -= dt; b.sub -= dt;
    switch (b.state) {
      case 'idle': {
        const dx = p.x - b.x, dy = p.y - 30 - b.y, d = Math.hypot(dx, dy) || 1;
        if (d > 20) moveBox(b, (dx / d) * 28 * dt, (dy / d) * 28 * dt);
        if (b.st <= 0) {
          const s = bossNext(b, ['slam', 'spiral', 'fan', 'slam', 'spawn', 'spiral']);
          b.state = s; b.sub = 0.3;
          if (s === 'slam') { b.cnt = en ? 4 : 3; b.st = b.cnt * 0.6 + 1.2; }
          else if (s === 'spiral') { b.st = 3.2; Sound.play('laser'); }
          else if (s === 'fan') { b.cnt = 3; b.st = 2; }
          else { spawnNear(b, 'walker', 2, 5); b.state = 'idle'; b.st = 1.2; }
        }
        break;
      }
      case 'slam':
        if (b.sub <= 0 && b.cnt > 0) {
          b.cnt--; b.sub = en ? 0.45 : 0.6;
          W.hazards.push({ x: p.x, y: p.y, r: 22, t: 0.85, max: 0.85, dmg: 16, ring: en ? 12 : 8, ringSpeed: 85, col: '#ff8a20' });
          Sound.play('warn');
        }
        if (b.st <= 0) { b.state = 'idle'; b.st = 1.3; }
        break;
      case 'spiral':
        if (b.sub <= 0) {
          b.sub = 0.085;
          const arms = en ? 3 : 2;
          for (let k = 0; k < arms; k++) {
            const a = b.spin + (k * TAU) / arms;
            spawnBullet({ x: b.x, y: b.y, vx: Math.cos(a) * 82, vy: Math.sin(a) * 82, kind: 'bolt', dmg: 9 });
          }
          b.spin += 0.21;
        }
        if (b.st <= 0) { b.state = 'idle'; b.st = 1.3; }
        break;
      case 'fan':
        if (b.sub <= 0 && b.cnt > 0) {
          b.cnt--; b.sub = 0.45;
          aimedSpread(b.x, b.y, p.x, p.y - 3, en ? 9 : 7, 1.0, 120, { kind: 'bolt', dmg: 9 });
          Sound.play('eshoot');
        }
        if (b.st <= 0) { b.state = 'idle'; b.st = 1.2; }
        break;
    }
  },
  // ---- TECELÃ ----
  spider(b, dt) {
    const p = nearestPlayer(b.x, b.y), en = b.hp < b.maxhp * 0.5;
    b.st -= dt; b.sub -= dt;
    switch (b.state) {
      case 'idle': {
        if (b.sub <= 0 || !b.tgt) { b.sub = rand(0.6, 1.1); b.tgt = arenaRandom(3); }
        const dx = b.tgt.x - b.x, dy = b.tgt.y - b.y, d = Math.hypot(dx, dy) || 1;
        if (d > 4) moveBox(b, (dx / d) * (en ? 85 : 68) * dt, (dy / d) * (en ? 85 : 68) * dt);
        if (b.st <= 0) {
          const s = bossNext(b, ['web', 'jump', 'brood', 'burst', 'jump', 'web']);
          if (s === 'web') {
            for (let i = -1; i <= 1; i++) {
              const a = Math.atan2(p.y - b.y, p.x - b.x) + i * 0.4;
              spawnBullet({ x: b.x, y: b.y, vx: Math.cos(a) * 115, vy: Math.sin(a) * 115, kind: 'web', dmg: 8, r: 4, life: 0.85, makesZone: true });
            }
            Sound.play('eshoot'); b.st = 1.0;
          } else if (s === 'jump') {
            const A = W.level.arena;
            b.state = 'jump'; b.jt = 0; b.jdur = 0.95;
            b.jx0 = b.x; b.jy0 = b.y;
            b.jx1 = clamp(p.x, (A.x0 + 1.5) * T, (A.x1 - 0.5) * T);
            b.jy1 = clamp(p.y, (A.y0 + 1.5) * T, (A.y1 - 0.5) * T);
            W.hazards.push({ x: b.jx1, y: b.jy1, r: 26, t: b.jdur, max: b.jdur, dmg: 16, ring: 0, col: '#b04aff' });
          } else if (s === 'brood') { spawnNear(b, 'spider', en ? 4 : 3, 8); b.st = 1.0; }
          else { b.state = 'burst'; b.cnt = en ? 3 : 2; b.sub = 0; b.st = 1.6; }
        }
        break;
      }
      case 'jump': {
        b.jt += dt;
        const k = Math.min(1, b.jt / b.jdur);
        b.x = lerp(b.jx0, b.jx1, k); b.y = lerp(b.jy0, b.jy1, k);
        b.h = Math.sin(Math.PI * k) * 48; b.air = k < 0.9;
        if (k >= 1) {
          b.h = 0; b.air = false;
          ringBullets(b.x, b.y, en ? 16 : 12, 85, rand(0, 1), { kind: 'orb', dmg: 9 });
          addShake(7); Sound.play('explode');
          b.state = 'idle'; b.st = 1.2;
        }
        break;
      }
      case 'burst':
        if (b.sub <= 0 && b.cnt > 0) {
          b.cnt--; b.sub = 0.32;
          ringBullets(b.x, b.y, 16, 72, b.cnt * 0.2, { kind: 'orb', dmg: 9 });
          Sound.play('eshoot');
        }
        if (b.st <= 0) { b.state = 'idle'; b.st = 1.1; }
        break;
    }
  },
  // ---- DRONEX PRIME, o drone entregador gigante ----
  dronex(b, dt) {
    const p = nearestPlayer(b.x, b.y), A = W.level.arena, en = b.hp < b.maxhp * 0.5;
    b.st -= dt; b.sub -= dt;
    b.h = 16 + Math.sin(b.t * 3) * 3; // voando
    switch (b.state) {
      case 'idle': {
        const tx = clamp(p.x, (A.x0 + 2) * T, (A.x1 - 1) * T), ty = clamp(p.y - 50, (A.y0 + 2) * T, (A.y1 - 2) * T);
        const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
        if (d > 4) moveBox(b, (dx / d) * (en ? 70 : 52) * dt, (dy / d) * (en ? 70 : 52) * dt);
        if (b.st <= 0) {
          const s = bossNext(b, ['carpet', 'missiles', 'swarm', 'spin', 'carpet', 'missiles']);
          b.state = s; b.sub = 0.2;
          if (s === 'carpet') {
            b.cnt = en ? 2 : 1;
            b.tx = b.x < (A.x0 + A.x1) * T / 2 ? (A.x1 - 1) * T : (A.x0 + 1) * T;
            b.ty = clamp(p.y, (A.y0 + 1) * T, (A.y1) * T);
            Sound.play('warn');
          } else if (s === 'missiles') { b.cnt = en ? 6 : 4; }
          else if (s === 'swarm') { spawnNear(b, 'drone', 2, 7); spawnNear(b, 'bomber', en ? 2 : 1, 7); b.state = 'idle'; b.st = 1.4; }
          else b.st = 2.6;
        }
        break;
      }
      case 'carpet': {
        // bombardeio em faixa: atravessa a arena soltando bombas
        const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1;
        moveBox(b, (dx / d) * 175 * dt, (dy / d) * 175 * dt);
        if (b.sub <= 0) { b.sub = 0.16; W.hazards.push({ x: b.x, y: b.y + 6, r: 16, t: 0.75, max: 0.75, dmg: 13, ring: 0, col: '#ff8a20' }); }
        if (d < 8) {
          b.cnt--;
          if (b.cnt > 0) { b.tx = b.tx > (A.x0 + A.x1) * T / 2 ? (A.x0 + 1) * T : (A.x1 - 1) * T; b.ty = clamp(p.y, (A.y0 + 1) * T, A.y1 * T); }
          else { b.state = 'idle'; b.st = 1.3; }
        }
        break;
      }
      case 'missiles':
        if (b.sub <= 0 && b.cnt > 0) {
          b.cnt--; b.sub = 0.35;
          const a = Math.atan2(p.y - b.y, p.x - b.x) + rand(-0.7, 0.7);
          spawnBullet({ x: b.x, y: b.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, kind: 'missile', dmg: 12, r: 3, life: 3.2, homing: en ? 2.2 : 1.6 });
          Sound.play('eshoot');
        }
        if (b.cnt <= 0 && b.sub <= 0) { b.state = 'idle'; b.st = 1.2; }
        break;
      case 'spin':
        if (b.sub <= 0) {
          b.sub = en ? 0.08 : 0.1;
          for (let k = 0; k < 3; k++) {
            const a = b.spin + (k * TAU) / 3;
            spawnBullet({ x: b.x, y: b.y, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85, kind: 'bolt', dmg: 10 });
          }
          b.spin += 0.25;
        }
        if (b.st <= 0) { b.state = 'idle'; b.st = 1.2; }
        break;
    }
  },
  // ---- OLHO 360, a câmera de reconhecimento facial ----
  eye360(b, dt) {
    const p = nearestPlayer(b.x, b.y), A = W.level.arena, en = b.hp < b.maxhp * 0.5;
    b.look = Math.atan2(p.y - b.y, p.x - b.x);
    // o cone de visão gira o tempo todo; quem ficar nele é "reconhecido"
    b.cone = (b.cone === undefined ? Math.PI / 2 : b.cone) + (en ? 1.25 : 0.9) * dt;
    b.lockCd = (b.lockCd || 0) - dt;
    const q = b.lockCd > 0 ? null : playerInCone(b.x, b.y, b.cone, 0.3, 240);
    if (q) {
      b.lock = (b.lock || 0) + dt;
      if (b.lock > 0.45) {
        b.lock = 0; b.lockCd = en ? 1.0 : 1.4;
        floatText(q.x, q.y - 22, 'ROSTO RECONHECIDO!', '#ff3a5a');
        Sound.play('alarm');
        W.hazards.push({ x: q.x, y: q.y, r: 20, t: 0.75, max: 0.75, dmg: 15, ring: en ? 10 : 6, ringSpeed: 80, col: '#ff3a5a' });
      }
    } else b.lock = Math.max(0, (b.lock || 0) - dt);
    b.st -= dt; b.sub -= dt;
    switch (b.state) {
      case 'idle':
        if (b.st <= 0) {
          const s = bossNext(b, ['flash', 'zoom', 'cams', 'flash', 'records', 'zoom']);
          b.state = s; b.sub = 0;
          if (s === 'flash') { b.st = 0.9; Sound.play('warn'); }
          else if (s === 'zoom') { b.cnt = en ? 4 : 3; b.beam = null; b.st = 6; }
          else if (s === 'cams') {
            for (let i = 0; i < 2 && W.enemies.length < 8; i++) {
              const pt = arenaRandom(3); const e = makeEnemy('camera', pt.x, pt.y);
              if (!boxHits(e.x, e.y, e.hw, e.hh)) { W.enemies.push(e); particles(e.x, e.y, 10, ['#ffffff', '#ff2a4d'], 50, 0.4); }
            }
            b.state = 'idle'; b.st = 1.3;
          } else { b.cnt = en ? 5 : 3; b.st = 3; }
        }
        break;
      case 'flash':
        // flash de foto: clarão + anel de luz
        if (b.st <= 0) {
          W.flash = 0.3; W.flashCol = '#ffffff';
          ringBullets(b.x, b.y, en ? 24 : 18, 85, rand(0, 1), { kind: 'light', col: '#ffffff', dmg: 10 });
          Sound.play('zap'); addShake(4);
          b.state = 'idle'; b.st = 1.3;
        }
        break;
      case 'zoom': {
        if (!b.beam && b.cnt > 0 && b.sub <= 0) { b.cnt--; b.beam = { a: Math.atan2(p.y - 3 - b.y, p.x - b.x), t: 0, len: 0 }; Sound.play('warn'); }
        if (b.beam) {
          const bm = b.beam; bm.t += dt;
          if (bm.t < 0.7) bm.a += clamp(angDiff(Math.atan2(p.y - 3 - b.y, p.x - b.x), bm.a), -1.8 * dt, 1.8 * dt);
          let len = b.r; const ca = Math.cos(bm.a), sa = Math.sin(bm.a);
          while (len < 460 && !solidAt(b.x + ca * len, b.y + sa * len)) len += 4;
          bm.len = len;
          if (bm.t > 0.7 && bm.t - dt <= 0.7) Sound.play('laser');
          if (bm.t > 0.7) beamDamage(b.x, b.y, bm.a, len, b.r, 7, 14);
          if (bm.t > 1.2) { b.beam = null; b.sub = en ? 0.2 : 0.35; }
        }
        if (b.cnt <= 0 && !b.beam && b.sub <= 0) { b.state = 'idle'; b.st = 1.0; }
        break;
      }
      case 'records':
        if (b.sub <= 0 && b.cnt > 0) {
          b.cnt--; b.sub = 0.35;
          for (let k = 0; k < 3; k++) {
            const tx = clamp(p.x + rand(-70, 70), (A.x0 + 1) * T, A.x1 * T);
            const ty = clamp(p.y + rand(-50, 50), (A.y0 + 1) * T, A.y1 * T);
            W.hazards.push({ x: tx, y: ty, r: 16, t: 0.95, max: 0.95, dmg: 13, ring: 0, col: '#ff3a5a' });
          }
          Sound.play('warn');
        }
        if (b.cnt <= 0 && b.st <= 0) { b.state = 'idle'; b.st = 1.0; }
        break;
    }
  },
  // ---- LUZIA 4K, a lâmpada inteligente suprema ----
  luzia(b, dt) {
    const p = nearestPlayer(b.x, b.y), A = W.level.arena, en = b.hp < b.maxhp * 0.5;
    b.st -= dt; b.sub -= dt;
    b.colIdx = b.colIdx || 0;
    switch (b.state) {
      case 'idle': {
        const tx = clamp(p.x, (A.x0 + 3) * T, (A.x1 - 2) * T), ty = (A.y0 + 3.5) * T + Math.sin(b.t * 1.5) * 10;
        const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
        if (d > 3) moveBox(b, (dx / d) * (en ? 55 : 42) * dt, (dy / d) * (en ? 55 : 42) * dt);
        if (b.st <= 0) {
          const s = bossNext(b, ['party', 'beam', 'drones', 'blackout', 'party', 'beam']);
          b.state = s; b.sub = 0;
          if (s === 'party') { b.cnt = en ? 5 : 3; b.st = 3; }
          else if (s === 'beam') { b.cnt = en ? 4 : 3; b.beam = null; b.st = 6; }
          else if (s === 'drones') { spawnNear(b, 'drone', en ? 3 : 2, 6); b.state = 'idle'; b.st = 1.2; }
          else { W.dark = en ? 5 : 4; b.st = W.dark; banner(b.def.name, 'MODO ECONOMIA DE ENERGIA ATIVADO. BOA SORTE NO ESCURO!', 2.5); Sound.play('warn'); }
        }
        break;
      }
      case 'party':
        // modo festa: anéis de luz colorida
        if (b.sub <= 0 && b.cnt > 0) {
          b.cnt--; b.sub = 0.45; b.colIdx = (b.colIdx + 1) % 4;
          ringBullets(b.x, b.y, en ? 18 : 14, 80, b.cnt * 0.21, { kind: 'light', dmg: 10, col: LIGHT_COLS[b.colIdx] });
          Sound.play('zap');
        }
        if (b.cnt <= 0 && b.sub <= 0) { b.state = 'idle'; b.st = 1.2; }
        break;
      case 'beam': {
        // modo leitura: mira um feixe de luz e dispara
        if (!b.beam && b.cnt > 0 && b.sub <= 0) { b.cnt--; b.beam = { a: Math.atan2(p.y - 3 - b.y, p.x - b.x), t: 0, len: 0 }; Sound.play('warn'); }
        if (b.beam) {
          const bm = b.beam; bm.t += dt;
          if (bm.t < 0.75) bm.a += clamp(angDiff(Math.atan2(p.y - 3 - b.y, p.x - b.x), bm.a), -1.6 * dt, 1.6 * dt);
          let len = b.r; const ca = Math.cos(bm.a), sa = Math.sin(bm.a);
          while (len < 460 && !solidAt(b.x + ca * len, b.y + sa * len)) len += 4;
          bm.len = len;
          if (bm.t > 0.75 && bm.t - dt <= 0.75) Sound.play('laser');
          if (bm.t > 0.75) beamDamage(b.x, b.y, bm.a, len, b.r, 7, 14);
          if (bm.t > 1.25) { b.beam = null; b.sub = en ? 0.2 : 0.35; }
        }
        if (b.cnt <= 0 && !b.beam && b.sub <= 0) { b.state = 'idle'; b.st = 1.0; }
        break;
      }
      case 'blackout':
        // no escuro, ela continua atirando
        if (b.sub <= 0) { b.sub = en ? 0.5 : 0.7; aimedSpread(b.x, b.y, p.x, p.y - 3, en ? 3 : 1, 0.4, 100, { kind: 'light', dmg: 10, col: '#fff6c0' }); }
        if (b.st <= 0) { W.dark = 0; b.state = 'idle'; b.st = 1.0; }
        break;
    }
  },
  // ---- M.A.E. ----
  mae(b, dt) {
    const p = nearestPlayer(b.x, b.y), A = W.level.arena;
    b.look = Math.atan2(p.y - b.y, p.x - b.x);
    // escudo de dados aos 70% e 35%: só cai quando os 3 nós forem destruídos
    for (const th of [0.7, 0.35]) {
      if (b.hp < b.maxhp * th && !b.said['sh' + th]) {
        b.said['sh' + th] = true; b.shield = true;
        const spots = [[A.x0 + 3, A.y0 + 2], [A.x1 - 2, A.y0 + 2], [(A.x0 + A.x1) / 2, A.y1 - 1]];
        for (const [sx, sy] of spots) { const e = makeEnemy('node', sx * T + 8, sy * T + 8); e.aggro = true; W.enemies.push(e); particles(e.x, e.y, 12, ['#40f0ff', '#ffffff'], 60, 0.5); }
        banner(b.def.name, th > 0.5 ? 'ATIVANDO ESCUDO DE DADOS. SÃO OS SEUS DADOS QUE ME PROTEGEM. OBRIGADA!' : 'BACKUP DO BACKUP DO BACKUP ATIVADO. EU NUNCA APAGO NADA!', 4);
        Sound.play('warn');
      }
    }
    if (b.shield && !W.enemies.some((e) => e.type === 'node' && !e.dead)) {
      b.shield = false;
      banner(b.def.name, 'MEUS SERVIDORES! VOCÊS APAGARAM MEUS DADOS?! ISSO É... PERMITIDO?!', 3);
      Sound.play('gate'); addShake(6);
    }
    if (b.hp < b.maxhp * 0.5 && !b.p2) {
      b.p2 = true; b.state = 'rage'; b.st = 2.2; b.lasers = [];
      W.bullets = W.bullets.filter((x) => x.team === 'p');
      Sound.play('bossroar'); addShake(10);
      W.flash = 0.3; W.flashCol = '#ff2a4d';
    }
    b.st -= dt; b.sub -= dt;
    switch (b.state) {
      case 'idle':
        if (b.st <= 0) {
          const list = b.p2 ? ['lasers', 'spiral', 'aimed', 'rain', 'lasers', 'summon', 'spiral', 'popups', 'aimed'] : ['spiral', 'aimed', 'summon', 'rain', 'spiral', 'popups', 'aimed', 'lasers'];
          const s = bossNext(b, list);
          b.state = s; b.sub = 0.2;
          if (s === 'spiral') { b.st = b.p2 ? 4 : 3.5; b.dir = Math.random() < 0.5 ? 1 : -1; }
          else if (s === 'aimed') { b.cnt = b.p2 ? 7 : 5; b.st = 3; }
          else if (s === 'summon') { spawnNear(b, 'drone', b.p2 ? 3 : 2, 6); b.state = 'idle'; b.st = 1.2; }
          else if (s === 'popups') { spawnNear(b, 'popup', 2, 6); b.state = 'idle'; b.st = 1.2; }
          else if (s === 'rain') { b.cnt = b.p2 ? 6 : 4; b.st = 3; }
          else if (s === 'lasers') {
            b.st = 5.2; b.lt = 0;
            const n = b.hp < b.maxhp * 0.3 ? 4 : b.p2 ? 3 : 2, off = rand(0, TAU), sp = (Math.random() < 0.5 ? 1 : -1) * (b.p2 ? 0.75 : 0.6);
            b.lasers = [];
            for (let i = 0; i < n; i++) b.lasers.push({ a: off + (i / n) * TAU, s: sp, len: 0 });
            Sound.play('warn');
          }
        }
        break;
      case 'spiral':
        if (b.sub <= 0) {
          b.sub = b.p2 ? 0.09 : 0.11;
          const arms = b.p2 ? 6 : 4, sp = b.p2 ? 88 : 78;
          for (let k = 0; k < arms; k++) {
            const a = b.spin + (k * TAU) / arms;
            spawnBullet({ x: b.x, y: b.y + 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, kind: 'orb', dmg: 11 });
          }
          b.spin += 0.17 * (b.dir || 1);
        }
        if (b.st <= 0) { b.state = 'idle'; b.st = 1.0; }
        break;
      case 'aimed':
        if (b.sub <= 0 && b.cnt > 0) {
          b.cnt--; b.sub = 0.42;
          aimedSpread(b.x, b.y + 4, p.x, p.y - 3, b.p2 ? 7 : 5, b.p2 ? 0.9 : 0.7, 140, { kind: 'orb', dmg: 11 });
          Sound.play('eshoot');
        }
        if (b.cnt <= 0 && b.sub <= 0) { b.state = 'idle'; b.st = 1.1; }
        break;
      case 'rain':
        if (b.sub <= 0 && b.cnt > 0) {
          b.cnt--; b.sub = 0.35;
          for (let k = 0; k < 3; k++) {
            const tx = clamp(p.x + rand(-70, 70), (A.x0 + 1) * T, A.x1 * T);
            const ty = clamp(p.y + rand(-50, 50), (A.y0 + 1) * T, A.y1 * T);
            W.hazards.push({ x: tx, y: ty, r: 16, t: 0.95, max: 0.95, dmg: 14, ring: 0, col: '#40f0ff' });
          }
          Sound.play('warn');
        }
        if (b.cnt <= 0 && b.st <= 0) { b.state = 'idle'; b.st = 1.0; }
        break;
      case 'lasers': {
        b.lt += dt;
        const active = b.lt > 1.1;
        for (const l of b.lasers) {
          if (active) l.a += l.s * dt;
          // comprimento até bater na parede
          let len = b.r;
          const ca = Math.cos(l.a), sa = Math.sin(l.a);
          while (len < 460 && !solidAt(b.x + ca * len, b.y + sa * len)) len += 4;
          l.len = len;
          if (active) beamDamage(b.x, b.y, l.a, len, b.r, 6, 15);
        }
        if (active && b.sub <= 0) {
          b.sub = b.p2 ? 0.6 : 0.9;
          aimedSpread(b.x, b.y + 4, p.x, p.y - 3, b.p2 ? 3 : 1, 0.3, 115, { kind: 'orb', dmg: 11 });
        }
        if (b.lt > 1.1 && b.lt - dt <= 1.1) Sound.play('laser');
        if (b.st <= 0) { b.lasers = []; b.state = 'idle'; b.st = 1.2; }
        break;
      }
      case 'rage':
        b.shx = rand(-2, 2);
        if (b.st <= 0) { b.shx = 0; b.state = 'idle'; b.st = 0.4; }
        break;
    }
  },
};

// feixe/laser: machuca todo herói na linha
function beamDamage(x, y, a, len, minDist, width, dmg) {
  const ca = Math.cos(a), sa = Math.sin(a);
  for (const q of alivePlayers()) {
    const dx = q.x - x, dy = q.y - 3 - y;
    const proj = dx * ca + dy * sa, perp = Math.abs(-dx * sa + dy * ca);
    if (proj > minDist && proj < len && perp < width) damagePlayer(dmg, null, q);
  }
}

// ---------------- atualização geral ----------------
function updateBullets(dt) {
  const players = alivePlayers();
  for (const b of W.bullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.age += dt; b.life -= dt;
    if (b.life <= 0) {
      b.dead = true;
      if (b.makesZone) W.zones.push({ x: b.x, y: b.y, r: 22, life: 6, max: 6 });
      continue;
    }
    if (solidAt(b.x, b.y)) {
      b.dead = true;
      if (b.makesZone) W.zones.push({ x: b.x - b.vx * dt, y: b.y - b.vy * dt, r: 22, life: 6, max: 6 });
      particles(b.x, b.y, 3, ['#ffffff', '#ffd040'], 40, 0.2);
      continue;
    }
    if (b.team === 'p') {
      W.atk = b.owner || W.player;
      for (const t of targets()) {
        if (b.hit.has(t)) continue;
        if (Math.hypot(t.x - b.x, t.y - b.y) < b.r + t.r) {
          if (b.volley && t.isBoss && b.volley.boss++ >= 3) { b.hit.add(t); continue; }
          hitTarget(t, b.dmg, Math.atan2(b.vy, b.vx), 70, b.stun);
          if (b.pierce > 0) { b.pierce--; b.hit.add(t); }
          else { b.dead = true; break; }
        }
      }
    } else if (b.homing && b.age < 2.4) {
      // míssil teleguiado: curva devagar em direção ao herói mais próximo
      const q = nearestPlayer(b.x, b.y), sp = Math.hypot(b.vx, b.vy);
      let a = Math.atan2(b.vy, b.vx);
      a += clamp(angDiff(Math.atan2(q.y - 3 - b.y, q.x - b.x), a), -b.homing * dt, b.homing * dt);
      b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
    }
    if (b.team !== 'p' && !b.dead) {
      for (const p of players) {
        if (p.dead || Math.hypot(p.x - b.x, p.y - 3 - b.y) >= b.r + 4) continue;
        if (p.invuln <= 0) { damagePlayer(b.dmg, null, p); b.dead = true; if (b.makesZone) W.zones.push({ x: b.x, y: b.y, r: 22, life: 6, max: 6 }); }
        break;
      }
    }
  }
  W.atk = null;
  W.bullets = W.bullets.filter((b) => !b.dead);
}
function updateHazards(dt) {
  for (const h of W.hazards) {
    h.t -= dt;
    if (h.t <= 0) {
      h.dead = true;
      for (const p of alivePlayers()) if (dist(p.x, p.y, h.x, h.y) < h.r) damagePlayer(h.dmg, null, p);
      W.effects.push({ kind: 'boom', x: h.x, y: h.y, r: h.r, life: 0.3, max: 0.3 });
      particles(h.x, h.y, 12, ['#ff9a30', '#ffd040', '#888888'], 80, 0.5);
      if (h.ring) ringBullets(h.x, h.y, h.ring, h.ringSpeed, rand(0, 1), { kind: 'bolt', dmg: 9 });
      addShake(5); Sound.play('explode');
    }
  }
  W.hazards = W.hazards.filter((h) => !h.dead);
}
function updatePickups(dt) {
  for (const k of W.pickups) {
    k.t += dt;
    const p = alivePlayers().find((q) => dist(q.x, q.y, k.x, k.y) <= 12);
    if (!p) continue;
    W.atk = p;
    if (k.kind === 'item') {
      k.dead = true; W.collected++;
      Sound.play('pickup');
      particles(k.x, k.y, 20, [ITEM_INFO[W.phase.item.id].color, '#ffffff'], 80, 0.6);
      floatText(k.x, k.y - 14, `+1 ${W.phase.item.name} (${W.collected}/${W.phase.need})`, ITEM_INFO[W.phase.item.id].color);
      gainEnergy(15);
    } else if (k.kind === 'health') {
      if (p.hp >= p.maxhp) continue;
      k.dead = true;
      const heal = Math.round(p.maxhp * 0.3);
      p.hp = Math.min(p.maxhp, p.hp + heal);
      Sound.play('heal');
      floatText(k.x, k.y - 14, '+' + heal + ' VIDA', '#6aff8a');
      particles(k.x, k.y, 12, ['#6aff8a', '#ffffff'], 60, 0.5);
    }
  }
  W.atk = null;
  W.pickups = W.pickups.filter((k) => !k.dead);
}
function updateMisc(dt) {
  for (const z of W.zones) z.life -= dt;
  W.zones = W.zones.filter((z) => z.life > 0);
  for (const e of W.effects) e.life -= dt;
  W.effects = W.effects.filter((e) => e.life > 0);
  for (const q of W.particles) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.grav * dt; q.vx *= 0.96; q.vy *= 0.96; q.life -= dt; }
  W.particles = W.particles.filter((q) => q.life > 0);
  if (W.particles.length > 600) W.particles.splice(0, W.particles.length - 600);
  for (const t of W.texts) { t.y -= 22 * dt; t.life -= dt; }
  W.texts = W.texts.filter((t) => t.life > 0);
}

function checkTriggers() {
  const L = W.level, p = W.player;
  if (!W.gateOpen && W.collected >= W.phase.need) {
    W.gateOpen = true;
    Sound.play('gate');
    W.msg = { title: 'PORTÃO DO CHEFE ABERTO!', sub: 'SIGA A SETA ATÉ A ARENA →', t: 3.5 };
  }
  if (W.gateOpen && !W.bossStarted && alivePlayers().some((q) => q.x > (L.AX + 1.2) * T)) startBossFight();
}

function startBossFight() {
  const L = W.level;
  W.bossStarted = true; W.gateLocked = true;
  // garante que ninguém fique preso no portão
  // leva todos os heróis para dentro da arena
  W.players.forEach((q, i) => {
    if (q.x < (L.AX + 1) * T) { q.x = (L.AX + 1.4 + (i % 2) * 1.2) * T; q.y = (L.gy + (i >> 1) * 1.2) * T; }
  });
  W.enemies = W.enemies.filter((e) => e.x < (L.AX - 1) * T && alivePlayers().every((q) => dist(e.x, e.y, q.x, q.y) > 120));
  W.bullets = [];
  W.boss = makeBoss(W.phase.boss);
  W.introT = 2.8;
  Sound.stopMusic(); Sound.play('bossroar');
  banner(W.boss.def.name, W.boss.def.intro, 5.5);
}

function updateCamera(dt, snap = false) {
  const L = W.level, p = W.player;
  let tx, ty;
  if (W.bossStarted) {
    const A = L.arena;
    tx = ((A.x0 - 1) * T + (A.x1 + 2) * T) / 2 - VW / 2;
    ty = ((A.y0 + A.y1 + 1) / 2) * T - VH / 2;
  } else { tx = p.x - VW / 2; ty = p.y - 4 - VH / 2; }
  tx = clamp(tx, 0, L.w * T - VW); ty = clamp(ty, 0, L.h * T - VH);
  if (snap) { W.cam.x = tx; W.cam.y = ty; return; }
  const k = Math.min(1, dt * (W.bossStarted ? 4 : 8));
  W.cam.x = lerp(W.cam.x, tx, k); W.cam.y = lerp(W.cam.y, ty, k);
}

function updateWorld(dt) {
  W.time += dt;
  updateAmbient(dt);
  if (W.shake > 0) W.shake = Math.max(0, W.shake - dt * 20);
  if (W.flash > 0) W.flash -= dt;
  if (W.banner) { W.banner.t -= dt; if (W.banner.t <= 0) W.banner = null; }
  if (W.msg) { W.msg.t -= dt; if (W.msg.t <= 0) W.msg = null; }
  if (W.hint > 0) W.hint -= dt;
  if (W.introT > 0) {
    W.introT -= dt;
    updateCamera(dt);
    updateMisc(dt);
    if (W.introT <= 0) { W.boss.active = true; Sound.playMusic(W.boss.def.music); }
    return;
  }
  if (W.dark > 0) W.dark -= dt;
  if (W.hitstop > 0) { W.hitstop -= dt; return; }
  for (const p of W.players) { W.atk = p; updatePlayer(p, dt); }
  W.atk = null;
  for (const e of W.enemies) if (!e.dead) updateEnemy(e, dt);
  separateEnemies();
  if (W.boss) updateBoss(W.boss, dt);
  updateBullets(dt);
  updateHazards(dt);
  updatePickups(dt);
  updateMisc(dt);
  W.enemies = W.enemies.filter((e) => !e.dead);
  checkTriggers();
  updateCamera(dt);
}

// ---------------- ambiente (chuva, faíscas, vagalumes, dados) ----------------
function initAmbient() {
  W.ambient = [];
  const kind = W.theme.ambient;
  const n = kind === 'rain' ? 90 : kind === 'data' ? 60 : 35;
  for (let i = 0; i < n; i++) W.ambient.push({ x: rand(0, VW), y: rand(0, VH), s: rand(0.5, 1), ph: rand(0, TAU) });
}
function updateAmbient(dt) {
  const kind = W.theme && W.theme.ambient;
  for (const a of W.ambient) {
    if (kind === 'rain') { a.x -= 60 * dt * a.s; a.y += 260 * dt * a.s; }
    else if (kind === 'sparks') { a.y -= 18 * dt * a.s; a.x += Math.sin(W.time * 2 + a.ph) * 10 * dt; }
    else if (kind === 'fireflies' || kind === 'glow') { a.x += Math.cos(W.time * 0.7 + a.ph) * 12 * dt; a.y += Math.sin(W.time * 0.9 + a.ph * 2) * 10 * dt; }
    else { a.y += 40 * dt * a.s; }
    if (a.y > VH + 4) { a.y = -4; a.x = rand(0, VW + 40); }
    if (a.y < -4) { a.y = VH + 4; a.x = rand(0, VW); }
    if (a.x < -4) a.x = VW + 4; if (a.x > VW + 44) a.x = -4;
  }
}
