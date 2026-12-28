// =====================================================
// Controles de toque (celular): joystick, botões e toque nos menus
// =====================================================
const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 0 && window.matchMedia && matchMedia('(pointer: coarse)').matches);

const Touch = {
  active: IS_MOBILE,          // mostra os controles na tela
  pointers: new Map(),        // dedo -> { role, x, y }
  stick: { on: false, cx: 0, cy: 0, x: 0, y: 0 },
  taps: [],                   // toques rápidos (menus), em pixels do jogo
  pauseTap: false,
  // posições na tela do jogo (384x216)
  L: {
    stick: { x: 48, y: 164, r: 26 },
    attack: { x: 344, y: 168, r: 21, label: 'ATQ' },
    special: { x: 298, y: 190, r: 15, label: 'ESP' },
    dash: { x: 352, y: 122, r: 15, label: 'ESQ' },
    pause: { x: VW / 2, y: 13, r: 10, label: 'II' },
  },

  init(cv) {
    this.cv = cv;
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', (e) => this.down(e), { passive: false });
    window.addEventListener('pointermove', (e) => this.move(e), { passive: false });
    window.addEventListener('pointerup', (e) => this.up(e));
    window.addEventListener('pointercancel', (e) => this.up(e));
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
  },
  toGame(e) {
    const r = this.cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * VW) / r.width, y: ((e.clientY - r.top) * VH) / r.height };
  },
  inPlay() { return this.active && Game.state === 'play' && !Game.paused; },
  hitBtn(p, b, extra = 8) { return Math.hypot(p.x - b.x, p.y - b.y) < b.r + extra; },

  down(e) {
    if (e.pointerType === 'touch' && !this.active) { this.active = true; resize(); }
    if (e.pointerType === 'touch') enterMobileMode();
    Sound.init();
    Input.any = true;
    e.preventDefault();
    const p = this.toGame(e);
    let role = 'tap';
    if (this.inPlay()) {
      const L = this.L;
      if (this.hitBtn(p, L.pause, 6)) role = 'pause';
      else if (p.x < VW * 0.45) {
        role = 'stick';
        this.stick = { on: true, cx: p.x, cy: p.y, x: p.x, y: p.y };
      } else if (this.hitBtn(p, L.special)) role = 'special';
      else if (this.hitBtn(p, L.dash)) role = 'dash';
      else role = 'attack'; // qualquer outro toque na direita ataca
    }
    this.pointers.set(e.pointerId, { role, x: p.x, y: p.y });
    if (role === 'tap') this.taps.push(p);
    if (role === 'pause') this.pauseTap = true;
    try { this.cv.setPointerCapture(e.pointerId); } catch (err) { }
  },
  move(e) {
    const q = this.pointers.get(e.pointerId);
    if (!q) return;
    const p = this.toGame(e);
    q.x = p.x; q.y = p.y;
    if (q.role === 'stick') {
      const s = this.stick;
      s.x = p.x; s.y = p.y;
      // se o dedo for longe, a base do joystick acompanha
      const dx = s.x - s.cx, dy = s.y - s.cy, d = Math.hypot(dx, dy), max = this.L.stick.r * 1.4;
      if (d > max) { s.cx = s.x - (dx / d) * max; s.cy = s.y - (dy / d) * max; }
    }
    e.preventDefault();
  },
  up(e) {
    const q = this.pointers.get(e.pointerId);
    if (!q) return;
    if (q.role === 'stick') this.stick.on = false;
    this.pointers.delete(e.pointerId);
  },
  // junta o estado dos dedos com o do teclado (chamado por Input.update)
  apply(cur) {
    const s = this.stick;
    if (s.on) {
      const dx = s.x - s.cx, dy = s.y - s.cy, d = Math.hypot(dx, dy);
      if (d > 5) {
        if (dx / d > 0.38) cur.right = true;
        if (dx / d < -0.38) cur.left = true;
        if (dy / d > 0.38) cur.down = true;
        if (dy / d < -0.38) cur.up = true;
      }
    }
    for (const q of this.pointers.values()) {
      if (q.role === 'attack') cur.attack = true;
      else if (q.role === 'special') cur.special = true;
      else if (q.role === 'dash') cur.dash = true;
    }
    if (this.pauseTap) { cur.pause = true; this.pauseTap = false; }
    Input.tapList = this.taps.splice(0);
  },
  releaseAll() { this.pointers.clear(); this.stick.on = false; },

  draw(ctx) {
    if (!this.inPlay()) return;
    const L = this.L, p = W.player;
    ctx.globalAlpha = 0.5;
    // joystick
    const s = this.stick;
    const bx = s.on ? s.cx : L.stick.x, by = s.on ? s.cy : L.stick.y;
    pc(ctx, bx, by, L.stick.r, 'rgba(20,16,40,0.6)');
    pring(ctx, bx, by, L.stick.r, '#c8c0e0', 1);
    let kx = bx, ky = by;
    if (s.on) {
      const dx = s.x - bx, dy = s.y - by, d = Math.hypot(dx, dy) || 1, m = Math.min(d, L.stick.r - 6);
      kx = bx + (dx / d) * m; ky = by + (dy / d) * m;
    }
    ctx.globalAlpha = 0.75;
    pc(ctx, kx, ky, 10, '#4a4270'); pring(ctx, kx, ky, 10, '#ffffff', 1);
    // botões
    const pressed = (role) => [...this.pointers.values()].some((q) => q.role === role);
    const ready = p && p.energy >= 100;
    const btn = (b, role, col, on = true) => {
      ctx.globalAlpha = on ? (pressed(role) ? 0.9 : 0.6) : 0.45;
      pc(ctx, b.x, b.y, b.r, pressed(role) ? '#ffffff' : on ? col : '#8a7a50');
      pring(ctx, b.x, b.y, b.r, on ? '#14101c' : '#ffd040', 1);
      ctx.globalAlpha = on ? 1 : 0.8;
      Font.draw(ctx, b.label, b.x, b.y - 3, '#14101c', 1, 'center');
    };
    btn(L.attack, 'attack', '#ff5a7a');
    btn(L.special, 'special', ready && Math.floor(W.time * 6) % 2 ? '#fff4a0' : '#ffd040', ready);
    btn(L.dash, 'dash', '#40f0ff');
    // energia em volta do especial
    if (p && !ready) {
      ctx.globalAlpha = 0.9;
      const n = Math.floor((p.energy / 100) * 24);
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / 24) * TAU;
        prect(ctx, L.special.x + Math.cos(a) * (L.special.r + 2), L.special.y + Math.sin(a) * (L.special.r + 2), 1, 1, '#ffd040');
      }
    }
    ctx.globalAlpha = 0.6;
    pc(ctx, L.pause.x, L.pause.y, L.pause.r, '#14101c');
    pring(ctx, L.pause.x, L.pause.y, L.pause.r, '#c8c0e0', 1);
    ctx.globalAlpha = 1;
    prect(ctx, L.pause.x - 3, L.pause.y - 4, 2, 8, '#ffffff');
    prect(ctx, L.pause.x + 1, L.pause.y - 4, 2, 8, '#ffffff');
    ctx.globalAlpha = 1;
  },
};

// tela cheia + deitado (só funciona depois de um toque)
let mobileModeTried = false;
function enterMobileMode() {
  if (mobileModeTried) return;
  mobileModeTried = true;
  const el = document.documentElement;
  try {
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req && !document.fullscreenElement) {
      const pr = req.call(el, { navigationUI: 'hide' });
      if (pr && pr.then) pr.then(() => lockLandscape()).catch(() => { });
    } else lockLandscape();
  } catch (e) { }
}
function lockLandscape() {
  try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); } catch (e) { }
}

// toque que caiu dentro de um retângulo (para menus e botões)
function tapIn(x, y, w, h) {
  for (const t of Input.tapList || []) if (t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) return true;
  return false;
}
function anyTap() { return (Input.tapList || []).length > 0; }
