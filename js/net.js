// =====================================================
// MULTIJOGADOR NA REDE LOCAL (mesmo Wi-Fi / roteador / celular roteador)
// =====================================================
// Como funciona:
//  - Um aparelho CRIA A SALA (PC com o .exe ou celular com o app Android).
//    Ele roda o jogo de verdade (anfitrião) e abre um servidor na porta 7777.
//  - Os outros ENTRAM NA SALA digitando o IP do anfitrião. Eles só mandam
//    os comandos (andar, atacar...) e desenham o que o anfitrião envia.
const NET_PORT = 7777;
const NET_MAX = 4;
const BITS = { up: 1, down: 2, left: 4, right: 8, attack: 16, special: 32, dash: 64 };

// ---------- ponte com o servidor local (Electron ou Android) ----------
function lanBridge() {
  if (window.lan) return window.lan; // .exe (Electron, via preload)
  const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LanServer;
  if (!P) return null;
  // app Android: adapta o plugin nativo para a mesma interface
  return {
    start: () => P.start({ port: NET_PORT }),
    stop: () => P.stop(),
    send: (id, msg) => P.send({ id, data: msg }),
    broadcast: (msg, drop) => P.broadcast({ data: msg, drop: !!drop }),
    kick: (id) => P.kick({ id }),
    onEvent: (cb) => P.addListener('event', (ev) => cb(ev)),
  };
}
function canHost() { return !!lanBridge(); }

// entrada de um jogador remoto (o anfitrião aplica como se fosse um teclado)
class RemoteInput {
  constructor() { this.held = 0; this.tap = 0; this.cur = 0; this.prev = 0; }
  set(h, p) { this.held = h | 0; this.tap |= p | 0; }
  step() { this.prev = this.cur; this.cur = this.held | this.tap; this.tap = 0; }
  down(a) { return !!(this.cur & BITS[a]); }
  pressed(a) { return !!(this.cur & BITS[a]) && !(this.prev & BITS[a]); }
}

const Net = {
  role: null,          // 'host' | 'client' | null
  bridge: null, ws: null, myId: 0,
  peers: {},           // anfitrião: id -> { id, name, hero, upg, inp, last, mid }
  lobby: { players: [], phase: 0 },
  status: '', ips: [],
  snap: null, snapFresh: false,
  sndQueue: [], sendT: 0, lastBits: -1, tapBits: 0,
  listenerSet: false,
  mid: 0,              // número da partida atual (anfitrião e convidado)
  match: null,         // anfitrião: { mid, phase, players } da partida em andamento
  lastEnd: 'gameover',
  lastRx: 0, lastPulse: 0, syncT: 0,

  myName() { return (Game.save.lastName || hero().name).slice(0, 10); },
  now() { return performance.now() / 1000; },

  // ======================= ANFITRIÃO =======================
  async host() {
    this.leave(true);
    this.bridge = lanBridge();
    if (!this.bridge) { this.status = 'CRIAR SALA SÓ NO .EXE (PC) OU NO APP ANDROID'; return false; }
    this.status = 'ABRINDO A SALA...';
    let res;
    try { res = await this.bridge.start(); } catch (e) { res = { ok: false, error: String(e) }; }
    if (!res || !res.ok) { this.status = 'NÃO FOI POSSÍVEL ABRIR A SALA: ' + ((res && res.error) || '').slice(0, 30).toUpperCase(); return false; }
    this.role = 'host'; this.myId = 0; this.peers = {}; this.match = null;
    this.ips = res.ips || [];
    this.lobby.phase = Math.min(Game.save.done ? PHASES.length - 1 : Game.save.unlocked, PHASES.length - 1);
    if (!this.listenerSet) { this.bridge.onEvent((ev) => this.onHostEvent(ev)); this.listenerSet = true; }
    Sound.onPlay = (n) => { if (this.role === 'host' && Game.state === 'play' && this.sndQueue.length < 16 && !this.sndQueue.includes(n)) this.sndQueue.push(n); };
    this.status = '';
    this.pushLobby();
    return true;
  },
  inMatch() { return this.role === 'host' && Game.state === 'play' && W.mp && this.match; },
  dropPeer(id, kick) {
    const pe = this.peers[id];
    if (!pe) return;
    delete this.peers[id];
    if (kick && this.bridge.kick) { try { this.bridge.kick(id); } catch (e) { } }
    if (this.inMatch()) {
      W.players = W.players.filter((p) => p.netId !== id);
      this.match.players = this.match.players.filter((p) => p.id !== id);
      floatText(W.player.x, W.player.y - 24, pe.name + ' SAIU', '#ff8aa0');
      this.bridge.broadcast(JSON.stringify({ t: 'roster', mid: this.mid, players: this.match.players }));
    }
    this.pushLobby();
  },
  onHostEvent(ev) {
    if (this.role !== 'host') return;
    if (ev.type === 'leave') { this.dropPeer(ev.id, false); return; }
    if (ev.type !== 'msg') return;
    let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
    const pe = this.peers[ev.id];
    if (pe) pe.last = this.now();
    if (m.t === 'hello') {
      if (pe) { this.bridge.send(ev.id, JSON.stringify({ t: 'welcome', id: ev.id })); return; }
      if (Object.keys(this.peers).length >= NET_MAX - 1) {
        this.bridge.send(ev.id, JSON.stringify({ t: 'full', why: 'SALA CHEIA (MÁXIMO ' + NET_MAX + ' HERÓIS)' }));
        return;
      }
      const np = { id: ev.id, name: String(m.name || 'JOGADOR').slice(0, 10), hero: clamp(m.hero | 0, 0, CHARACTERS.length - 1), upg: m.upg || {}, inp: new RemoteInput(), last: this.now(), mid: 0 };
      this.peers[ev.id] = np;
      this.bridge.send(ev.id, JSON.stringify({ t: 'welcome', id: ev.id }));
      Sound.play('confirm');
      if (this.inMatch()) this.addToMatch(np); // entrou (ou voltou) com a partida rolando
      this.pushLobby();
    } else if (!pe) return;
    else if (m.t === 'hero') { pe.hero = clamp(m.hero | 0, 0, CHARACTERS.length - 1); this.pushLobby(); }
    else if (m.t === 'in') pe.inp.set(m.h, m.p);
    else if (m.t === 'ready') pe.mid = m.mid | 0;
    else if (m.t === 'sync' && this.inMatch()) {
      if (!this.match.players.some((p) => p.id === pe.id)) this.addToMatch(pe);
      else this.sendStart(pe.id);
    }
  },
  // coloca um jogador numa partida que já está rolando (perto do anfitrião)
  addToMatch(pe) {
    const info = { id: pe.id, name: pe.name, hero: pe.hero, upg: pe.upg };
    this.match.players.push(info);
    const near = W.players.find((p) => !p.dead) || W.player;
    const p = makePlayer(CHARACTERS[pe.hero], near.x + 12, near.y, W.phase.num, pe.upg || {});
    p.netId = pe.id; p.name = pe.name; p.inp = pe.inp; p.invuln = 2;
    W.players.push(p);
    floatText(p.x, p.y - 24, pe.name + ' ENTROU', '#6aff8a');
    this.bridge.broadcast(JSON.stringify({ t: 'roster', mid: this.mid, players: this.match.players }));
    this.sendStart(pe.id);
  },
  sendStart(id) {
    if (!this.match) return;
    this.bridge.send(id, JSON.stringify({ t: 'start', mid: this.mid, phase: this.match.phase, players: this.match.players }));
  },
  lobbyPlayers() {
    const list = [{ id: 0, name: this.myName(), hero: Game.charIdx, upg: Game.save.upg || {} }];
    for (const pe of Object.values(this.peers)) list.push({ id: pe.id, name: pe.name, hero: pe.hero, upg: pe.upg });
    return list;
  },
  pushLobby() {
    if (this.role !== 'host') return;
    this.lobby.players = this.lobbyPlayers();
    this.bridge.broadcast(JSON.stringify({ t: 'lobby', players: this.lobby.players, phase: this.lobby.phase, st: Game.state === 'play' ? 'play' : 'lobby', mid: this.mid, end: this.lastEnd }));
  },
  hostStart() {
    const players = this.lobbyPlayers();
    this.mid++;
    this.match = { mid: this.mid, phase: this.lobby.phase, players };
    for (const pe of Object.values(this.peers)) pe.mid = 0;
    this.bridge.broadcast(JSON.stringify({ t: 'start', mid: this.mid, phase: this.lobby.phase, players }));
    startPhaseMP(this.lobby.phase, players, 0);
  },
  hostTick(dt) {
    // aplica os comandos dos jogadores remotos e envia o estado ~30x por segundo
    for (const pe of Object.values(this.peers)) pe.inp.step();
    this.sendT -= dt;
    if (this.sendT <= 0) {
      this.sendT = 1 / 30;
      this.bridge.broadcast(JSON.stringify(makeSnapshot()), true);
      this.sndQueue = [];
    }
  },
  hostEnd(kind) {
    this.lastEnd = kind;
    this.match = null;
    this.bridge.broadcast(JSON.stringify({ t: 'end', kind, mid: this.mid }));
  },

  // ======================= CONVIDADO =======================
  join(ip) {
    this.leave(true);
    this.status = 'CONECTANDO EM ' + ip + '...';
    let ws;
    try { ws = new WebSocket('ws://' + ip + ':' + NET_PORT); } catch (e) { this.status = 'ENDEREÇO INVÁLIDO'; return; }
    this.ws = ws; this.role = 'client'; this.mid = 0; this.lastRx = this.now();
    const timeout = setTimeout(() => { if (this.ws === ws && ws.readyState !== 1) { this.ws = null; this.role = null; try { ws.close(); } catch (e) { } this.status = 'NÃO ACHEI A SALA. CONFIRA O IP E O WI-FI.'; } }, 8000);
    ws.onopen = () => {
      clearTimeout(timeout);
      this.lastRx = this.now();
      this.status = 'CONECTADO! AGUARDANDO A SALA...';
      ws.send(JSON.stringify({ t: 'hello', name: this.myName(), hero: Game.charIdx, upg: Game.save.upg || {} }));
    };
    ws.onmessage = (ev) => { if (this.ws === ws) { this.lastRx = this.now(); this.onClientMsg(ev.data); } };
    ws.onclose = () => {
      clearTimeout(timeout);
      if (this.ws !== ws) return;
      this.clientLost();
    };
  },
  clientLost() {
    const w = this.ws;
    this.ws = null; this.role = null; this.snap = null;
    if (w) { try { w.close(); } catch (e) { } }
    if (['lanlobby', 'play', 'lanend'].includes(Game.state)) {
      Sound.stopMusic();
      Game.lanMsg = 'A CONEXÃO COM A SALA CAIU. ENTRE DE NOVO PARA VOLTAR.';
      setState('lanmenu');
    } else if (!this.status.startsWith('NÃO')) this.status = 'NÃO FOI POSSÍVEL CONECTAR';
  },
  onClientMsg(data) {
    let m; try { m = JSON.parse(data); } catch (e) { return; }
    if (m.t === 'welcome') {
      this.myId = m.id; this.status = '';
      Game.save.lastIp = Game.lanIp; writeSave();
      if (Game.state !== 'play') setState('lanlobby');
    } else if (m.t === 'full') { this.status = m.why; this.leave(true); }
    else if (m.t === 'lobby') {
      this.lobby.players = m.players; this.lobby.phase = m.phase;
      // perdeu o aviso de fim de partida: volta para a sala
      if (m.st === 'lobby' && Game.state === 'play' && W.client) { Game.lanEnd = m.end || 'gameover'; setState('lanend'); }
    } else if (m.t === 'start') {
      if (!(Game.state === 'play' && W.client && this.mid === m.mid)) {
        try { startPhaseClient(m.phase, m.players); this.mid = m.mid; }
        catch (e) { console.error(e); this.clientSend({ t: 'sync' }); return; }
      }
      this.clientSend({ t: 'ready', mid: m.mid });
    } else if (m.t === 'roster') { if (Game.state === 'play' && W.client && m.mid === this.mid) applyRoster(m.players); }
    else if (m.t === 'snap') {
      if (Game.state === 'play' && W.client && m.mid === this.mid) { this.snap = m; this.snapFresh = true; }
      else if (Game.state !== 'lanend' || m.mid !== this.mid) this.askSync(); // a partida começou e eu fiquei para trás
    } else if (m.t === 'end') { if (m.mid === undefined || m.mid === this.mid) { Game.lanEnd = m.kind; setState('lanend'); } }
  },
  askSync() {
    const t = this.now();
    if (t - this.syncT < 1) return;
    this.syncT = t;
    this.clientSend({ t: 'sync' });
  },
  clientSend(obj) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(obj)); },
  clientTick(dt) {
    // envia os comandos quando mudam (ou a cada 100 ms)
    let bits = 0;
    for (const k in BITS) if (Input.down(k)) bits |= BITS[k];
    for (const k in BITS) if (Input.pressed(k)) this.tapBits |= BITS[k];
    this.sendT -= dt;
    if (bits !== this.lastBits || this.tapBits || this.sendT <= 0) {
      this.clientSend({ t: 'in', h: bits, p: this.tapBits });
      this.lastBits = bits; this.tapBits = 0; this.sendT = 0.1;
    }
    if (this.snapFresh) { applySnapshot(this.snap); this.snapFresh = false; }
    smoothClient(dt);
  },

  // ======================= PULSO (2x por segundo, mesmo em segundo plano) =======================
  pulse() {
    const t = this.now();
    const gap = t - (this.lastPulse || t);
    this.lastPulse = t;
    if (gap > 3) { // o aparelho estava dormindo: não derruba ninguém por isso
      this.lastRx = t;
      for (const pe of Object.values(this.peers)) pe.last = t;
      return;
    }
    if (this.role === 'host') {
      for (const pe of Object.values(this.peers)) if (t - pe.last > 15) this.dropPeer(pe.id, true); // conexão fantasma
      if (this.inMatch()) {
        // quem não confirmou a partida recebe o "começar" de novo
        for (const pe of Object.values(this.peers)) if (pe.mid !== this.mid && this.match.players.some((p) => p.id === pe.id)) this.sendStart(pe.id);
      } else this.pushLobby(); // sinal de vida da sala
    } else if (this.role === 'client' && this.ws && this.ws.readyState === 1) {
      this.clientSend({ t: 'ping' });
      if (t - this.lastRx > 10) this.clientLost();
    }
  },

  leave(silent) {
    if (this.role === 'host' && this.bridge) { try { this.bridge.stop(); } catch (e) { } }
    if (this.ws) { const w = this.ws; this.ws = null; try { w.close(); } catch (e) { } }
    this.role = null; this.peers = {}; this.snap = null; this.match = null;
    Sound.onPlay = null;
    if (!silent) this.status = '';
  },
};
setInterval(() => Net.pulse(), 500);

// ======================= PARTIDA =======================
// monta a fase com vários heróis (anfitrião: myId 0; convidado: myId dele)
function setupPhaseMP(idx, players, myId) {
  Game.phaseIdx = idx;
  resetWorld();
  const ph = PHASES[idx];
  W.phase = ph; W.theme = THEMES[ph.theme];
  W.mp = true;
  W.mpScale = 1 + 0.35 * (players.length - 1);
  W.mpBossScale = 1 + 0.5 * (players.length - 1);
  W.level = generateLevel(ph);
  bakeLevel(W.level, ph.theme);
  const L = W.level;
  W.players = players.map((pl, i) => {
    const p = makePlayer(CHARACTERS[pl.hero], L.start.x * T + 8 + (i % 2) * 14, L.start.y * T + 8 + ((i >> 1) - 0.5) * 14, ph.num, pl.upg || {});
    p.netId = pl.id; p.name = pl.name;
    return p;
  });
  W.player = W.players.find((p) => p.netId === myId) || W.players[0];
  initAmbient();
  updateCamera(0, true);
}
function startPhaseMP(idx, players) {
  setupPhaseMP(idx, players, 0);
  const L = W.level, ph = W.phase;
  for (const p of W.players) if (p.netId !== 0) p.inp = Net.peers[p.netId] ? Net.peers[p.netId].inp : new RemoteInput();
  for (const e of L.enemies) W.enemies.push(makeEnemy(e.type, e.x * T + 8, e.y * T + 8));
  for (const it of L.items) W.pickups.push({ kind: 'item', x: it.x * T + 8, y: it.y * T + 10, t: rand(0, 3) });
  for (const h of L.health) W.pickups.push({ kind: 'health', x: h.x * T + 8, y: h.y * T + 10, t: 0 });
  W.msg = { title: 'SETOR ' + ph.num, sub: ph.name, extra: 'MULTIJOGADOR: ' + W.players.length + ' HERÓIS', t: 4 };
  Sound.playMusic('level');
  Game.paused = false;
  setState('play');
}
function startPhaseClient(idx, players) {
  setupPhaseMP(idx, players, Net.myId);
  W.client = true;
  Net.snap = null; Net.lastBits = -1;
  Sound.playMusic('level');
  Game.paused = false;
  setState('play');
}

// convidado: alguém entrou ou saiu no meio da partida
function applyRoster(players) {
  for (const pl of players) {
    if (W.players.some((p) => p.netId === pl.id)) continue;
    const ref = W.player;
    const p = makePlayer(CHARACTERS[pl.hero] || CHARACTERS[0], ref.x + 12, ref.y, W.phase.num, pl.upg || {});
    p.netId = pl.id; p.name = pl.name;
    W.players.push(p);
  }
  W.players = W.players.filter((p) => players.some((pl) => pl.id === p.netId));
  if (!W.players.includes(W.player) && W.players.length) W.player = W.players[0];
}

// ---------- estado enviado pelo anfitrião ----------
const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
function makeSnapshot() {
  const b = W.boss;
  return {
    t: 'snap', mid: Net.mid,
    g: {
      c: W.collected, go: W.gateOpen ? 1 : 0, gl: W.gateLocked ? 1 : 0, bs: W.bossStarted ? 1 : 0, bd: W.bossDone ? 1 : 0,
      it: r2(W.introT), dk: r2(W.dark), sh: r1(W.shake), fl: r2(W.flash), fc: W.flashCol, tm: r1(W.time), k: W.kills,
      bn: W.banner, ms: W.msg, ct: r2(W.clearT), dt: r2(W.deathT),
    },
    p: W.players.map((p) => [p.netId, r1(p.x), r1(p.y), r2(p.facing), p.flip ? 1 : 0, p.moving ? 1 : 0, r2(p.walkT), r2(p.atkT), r2(p.atkAng),
      Math.ceil(p.hp), p.maxhp, Math.round(p.energy), p.dead ? 1 : 0, p.special ? p.special.kind : 0, r2(p.spinA), r2(p.invuln), r2(p.dashT), r2(p.hurtFlash), Math.ceil(p.reviveT || 0), p.lvl]),
    e: W.enemies.map((e) => [e.id, e.type, r1(e.x), r1(e.y), r2(e.anim), e.flash > 0 ? 1 : 0, e.state, r2(e.stun), e.hp, e.maxhp, r2(e.aim || 0), r2(e.st || 0), e.ca === undefined ? null : r2(e.ca), e.alarm ? 1 : 0]),
    b: W.bullets.map((q) => [r1(q.x), r1(q.y), r1(q.vx), r1(q.vy), q.kind, q.r, q.col || 0, q.team === 'p' ? 1 : 0, r2(q.age)]),
    k: W.pickups.map((q) => [q.kind, r1(q.x), r1(q.y), r2(q.t)]),
    h: W.hazards.map((q) => [r1(q.x), r1(q.y), q.r, r2(q.t), q.max, q.col]),
    z: W.zones.map((q) => [r1(q.x), r1(q.y), q.r, r2(q.life), q.max]),
    fx: W.effects.map((q) => Object.assign({}, q)),
    tx: W.texts.map((q) => [r1(q.x), r1(q.y), q.text, q.col, r2(q.life)]),
    bo: b ? {
      kind: b.kind, x: r1(b.x), y: r1(b.y), hp: Math.ceil(b.hp), maxhp: b.maxhp, state: b.state, anim: r2(b.anim), flash: b.flash > 0 ? 0.08 : 0,
      colIdx: b.colIdx || 0, beam: b.beam, lasers: b.lasers, lt: r2(b.lt || 0), shield: b.shield ? 1 : 0, p2: b.p2 ? 1 : 0, h: r1(b.h || 0), look: r2(b.look || 0),
      dying: r2(b.dying), stun: r2(b.stun), shx: r1(b.shx || 0), active: b.active ? 1 : 0, t: r2(b.t), cone: b.cone === undefined ? null : r2(b.cone), lock: r2(b.lock || 0),
    } : null,
    snd: Net.sndQueue,
  };
}

// ---------- convidado: monta o mundo a partir do estado recebido ----------
function applySnapshot(s) {
  const g = s.g;
  W.collected = g.c; W.gateOpen = !!g.go; W.gateLocked = !!g.gl; W.bossStarted = !!g.bs; W.bossDone = !!g.bd;
  W.introT = g.it; W.dark = g.dk; W.shake = Math.max(W.shake, g.sh); W.flash = Math.max(W.flash, g.fl); W.flashCol = g.fc;
  W.time = g.tm; W.kills = g.k; W.banner = g.bn; W.msg = g.ms;
  // heróis
  for (const a of s.p) {
    const p = W.players.find((q) => q.netId === a[0]);
    if (!p) continue;
    p.tx = a[1]; p.ty = a[2];
    if (p.x === undefined || Math.hypot(p.x - a[1], p.y - a[2]) > 60) { p.x = a[1]; p.y = a[2]; }
    p.facing = a[3]; p.flip = !!a[4]; p.moving = !!a[5]; p.walkT = a[6]; p.atkT = a[7]; p.atkAng = a[8];
    p.hp = a[9]; p.maxhp = a[10]; p.energy = a[11]; p.dead = !!a[12];
    p.special = a[13] ? { kind: a[13] } : null; p.spinA = a[14]; p.invuln = a[15]; p.dashT = a[16]; p.hurtFlash = a[17]; p.reviveT = a[18]; p.lvl = a[19];
  }
  W.players = W.players.filter((p) => s.p.some((a) => a[0] === p.netId));
  if (!W.players.includes(W.player) && W.players.length) W.player = W.players[0];
  // robôs
  const old = new Map(W.enemies.map((e) => [e.id, e]));
  W.enemies = s.e.map((a) => {
    let e = old.get(a[0]);
    const d = ENEMY_TYPES[a[1]];
    if (!e) e = { id: a[0], type: a[1], def: d, hw: d.hw, hh: d.hh, r: d.r, x: a[2], y: a[3] };
    e.tx = a[2]; e.ty = a[3];
    e.anim = a[4]; e.flash = a[5] ? 0.1 : 0; e.state = a[6]; e.stun = a[7]; e.hp = a[8]; e.maxhp = a[9];
    e.aim = a[10]; e.st = a[11]; e.ca = a[12] === null ? undefined : a[12]; e.alarm = !!a[13];
    return e;
  });
  W.bullets = s.b.map((a) => ({ x: a[0], y: a[1], vx: a[2], vy: a[3], kind: a[4], r: a[5], col: a[6] || undefined, team: a[7] ? 'p' : 'e', age: a[8] }));
  W.pickups = s.k.map((a) => ({ kind: a[0], x: a[1], y: a[2], t: a[3] }));
  W.hazards = s.h.map((a) => ({ x: a[0], y: a[1], r: a[2], t: a[3], max: a[4], col: a[5] }));
  W.zones = s.z.map((a) => ({ x: a[0], y: a[1], r: a[2], life: a[3], max: a[4] }));
  W.effects = s.fx;
  W.texts = s.tx.map((a) => ({ x: a[0], y: a[1], text: a[2], col: a[3], life: a[4] }));
  // chefão
  if (s.bo) {
    const o = s.bo;
    if (!W.boss || W.boss.kind !== o.kind) W.boss = { isBoss: true, kind: o.kind, def: BOSSES[o.kind], r: BOSSES[o.kind].r, x: o.x, y: o.y, said: {} };
    const b = W.boss;
    b.tx = o.x; b.ty = o.y;
    Object.assign(b, { hp: o.hp, maxhp: o.maxhp, state: o.state, anim: o.anim, flash: o.flash, colIdx: o.colIdx, beam: o.beam, lasers: o.lasers || [], lt: o.lt,
      shield: !!o.shield, p2: !!o.p2, h: o.h, look: o.look, dying: o.dying, stun: o.stun, shx: o.shx, active: !!o.active, t: o.t, cone: o.cone === null ? undefined : o.cone, lock: o.lock });
    Sound.playMusic(b.def.music);
  } else if (W.boss) W.boss = null;
  // sons
  for (const n of s.snd || []) Sound.play(n);
}
function smoothClient(dt) {
  const k = Math.min(1, dt * 18);
  for (const p of W.players) if (p.tx !== undefined) { p.x = lerp(p.x, p.tx, k); p.y = lerp(p.y, p.ty, k); }
  for (const e of W.enemies) { e.x = lerp(e.x, e.tx, k); e.y = lerp(e.y, e.ty, k); }
  if (W.boss && W.boss.tx !== undefined) { W.boss.x = lerp(W.boss.x, W.boss.tx, k); W.boss.y = lerp(W.boss.y, W.boss.ty, k); }
  for (const q of W.bullets) { q.x += q.vx * dt; q.y += q.vy * dt; }
  for (const t of W.texts) { t.y -= 22 * dt; t.life -= dt; }
  for (const e of W.effects) e.life -= dt;
  W.effects = W.effects.filter((e) => e.life > 0);
  if (W.shake > 0) W.shake = Math.max(0, W.shake - dt * 20);
  if (W.flash > 0) W.flash -= dt;
  updateAmbient(dt);
  updateCamera(dt);
}
