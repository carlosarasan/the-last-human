// =====================================================
// Geração de fases + cenários em pixel art
// Tiles: 0 chão | 1 parede | 2 objeto sólido | 3 portão do chefe
// =====================================================

// ---------- objetos de cenário ----------
function propBarrel(c, x, y, r, body = '#b0562a', band = '#6e3416') {
  pellipse(c, x + 8, y + 14, 5, 1, 'rgba(0,0,0,0.35)');
  orect(c, x + 4, y + 3, 8, 11, body);
  prect(c, x + 4, y + 5, 8, 1, band); prect(c, x + 4, y + 10, 8, 1, band);
  prect(c, x + 5, y + 3, 1, 11, 'rgba(255,255,255,0.25)');
  pellipse(c, x + 8, y + 3, 3, 1, band);
}
function propToxic(c, x, y, r) {
  propBarrel(c, x, y, r, '#3a8a3a', '#1f5a1f');
  prect(c, x + 7, y + 6, 2, 3, '#d8ff40');
}
function propCrate(c, x, y) {
  pellipse(c, x + 8, y + 14, 6, 1, 'rgba(0,0,0,0.35)');
  orect(c, x + 2, y + 3, 12, 11, '#8a5a2b');
  prect(c, x + 2, y + 3, 12, 1, '#b07a40');
  pline(c, x + 2, y + 4, x + 13, y + 13, '#5e3c1c');
  pline(c, x + 13, y + 4, x + 2, y + 13, '#5e3c1c');
}
function propCar(c, x, y, r) {
  const col = pick(['#9a2f2f', '#2f5a9a', '#b89a2a', '#4a4a55']);
  pellipse(c, x + 8, y + 14, 7, 1, 'rgba(0,0,0,0.4)');
  orect(c, x + 1, y + 6, 14, 7, col);
  orect(c, x + 4, y + 2, 8, 4, col);
  prect(c, x + 5, y + 3, 6, 2, '#5a8ab0');
  prect(c, x + 6, y + 3, 1, 1, '#d0f0ff');
  prect(c, x + 2, y + 12, 3, 2, '#111'); prect(c, x + 11, y + 12, 3, 2, '#111');
  speck(c, x + 1, y + 6, r, ['#6b3a1a', '#7a4a2a'], 5, 14, 6);
}
function propTrash(c, x, y) {
  orect(c, x + 3, y + 5, 10, 9, '#2f6b3a');
  prect(c, x + 2, y + 3, 12, 2, '#245530');
  prect(c, x + 5, y + 7, 1, 5, '#245530'); prect(c, x + 10, y + 7, 1, 5, '#245530');
}
function propRock(c, x, y) {
  pellipse(c, x + 8, y + 11, 7, 4, '#14101c');
  pellipse(c, x + 8, y + 10, 6, 4, '#5a6470');
  pellipse(c, x + 7, y + 9, 3, 2, '#7a8490');
}
function propBush(c, x, y, r) {
  pc(c, x + 8, y + 9, 6, '#0b1a10');
  pc(c, x + 8, y + 9, 5, '#2c6b3a');
  pc(c, x + 6, y + 7, 3, '#3e8a4c');
  for (let i = 0; i < 3; i++) prect(c, x + 4 + Math.floor(r() * 8), y + 6 + Math.floor(r() * 6), 1, 1, r() < 0.5 ? '#ff7ad9' : '#7affe0');
}
function propCrystal(c, x, y) {
  pline(c, x + 5, y + 14, x + 5, y + 6, '#14101c', 3); pline(c, x + 5, y + 14, x + 5, y + 6, '#5a9aff', 1);
  orect(c, x + 7, y + 3, 3, 11, '#7ab8ff');
  prect(c, x + 7, y + 3, 1, 11, '#d0e8ff');
  orect(c, x + 11, y + 8, 2, 6, '#5a9aff');
}
function propServer(c, x, y, r) {
  orect(c, x + 3, y + 1, 10, 13, '#232838');
  prect(c, x + 3, y + 1, 10, 1, '#3a4258');
  for (let i = 0; i < 5; i++) {
    prect(c, x + 4, y + 3 + i * 2, 8, 1, '#151926');
    prect(c, x + 5 + Math.floor(r() * 6), y + 3 + i * 2, 1, 1, pick(['#3fff8a', '#ff3a5a', '#40c0ff']));
  }
}
function propTerminal(c, x, y) {
  orect(c, x + 2, y + 8, 12, 6, '#3a4050');
  orect(c, x + 3, y + 1, 10, 7, '#1b2030');
  prect(c, x + 4, y + 2, 8, 5, '#0f5a48');
  prect(c, x + 5, y + 3, 5, 1, '#3fffb0'); prect(c, x + 5, y + 5, 3, 1, '#3fffb0');
}
function propMachine(c, x, y, r) {
  orect(c, x + 2, y + 2, 12, 12, '#4a505c');
  prect(c, x + 2, y + 2, 12, 1, '#6a7280');
  pc(c, x + 8, y + 8, 3, '#14101c'); pc(c, x + 8, y + 8, 2, '#8a8f9c');
  prect(c, x + 3, y + 12, 3, 1, '#ffcc33'); prect(c, x + 10, y + 3, 2, 2, r() < 0.5 ? '#ff3030' : '#3fff8a');
}

function propSofa(c, x, y) {
  pellipse(c, x + 8, y + 14, 7, 1, 'rgba(0,0,0,0.35)');
  orect(c, x + 1, y + 5, 14, 8, '#6a4aa0');
  prect(c, x + 1, y + 5, 14, 2, '#8a6ac8');
  orect(c, x + 1, y + 9, 3, 5, '#5a3a90'); orect(c, x + 12, y + 9, 3, 5, '#5a3a90');
}
function propSpeaker(c, x, y, r) {
  pellipse(c, x + 8, y + 14, 4, 1, 'rgba(0,0,0,0.35)');
  orect(c, x + 5, y + 3, 6, 11, '#2a2a34');
  pc(c, x + 8, y + 9, 2, '#14101c');
  prect(c, x + 5, y + 3, 6, 1, r() < 0.5 ? '#40f0ff' : '#b04aff');
}
function propTV(c, x, y) {
  orect(c, x + 1, y + 2, 14, 9, '#14141a');
  prect(c, x + 2, y + 3, 12, 7, '#1a3a5a');
  prect(c, x + 5, y + 5, 6, 3, '#ff2a4d'); // olho da M.A.E. na TV
  prect(c, x + 7, y + 6, 2, 1, '#14101c');
  orect(c, x + 6, y + 12, 4, 2, '#3a3a44');
}
function propPlant(c, x, y) {
  orect(c, x + 5, y + 10, 6, 4, '#b06a3a');
  pc(c, x + 8, y + 6, 4, '#1f5a2a'); pc(c, x + 6, y + 5, 2, '#2f8a3a'); pc(c, x + 10, y + 7, 2, '#2f8a3a');
}

function propBench(c, x, y) {
  pellipse(c, x + 8, y + 13, 7, 1, 'rgba(0,0,0,0.35)');
  orect(c, x + 1, y + 6, 14, 3, '#8a5a2b'); prect(c, x + 1, y + 6, 14, 1, '#b07a40');
  orect(c, x + 1, y + 3, 14, 2, '#8a5a2b');
  prect(c, x + 2, y + 9, 1, 4, '#3a3a44'); prect(c, x + 13, y + 9, 1, 4, '#3a3a44');
}
function propPost(c, x, y) {
  orect(c, x + 7, y + 2, 2, 12, '#4a4f5a');
  orect(c, x + 4, y + 1, 8, 3, '#e8e8ee'); pc(c, x + 11, y + 2, 1, '#14101c'); prect(c, x + 5, y + 2, 1, 1, '#ff2a4d');
  orect(c, x + 5, y + 13, 6, 2, '#3a3a44');
}
function propKiosk(c, x, y) {
  orect(c, x + 2, y + 4, 12, 10, '#2f6b3a');
  prect(c, x + 1, y + 2, 14, 3, '#d63a3a');
  prect(c, x + 3, y + 7, 10, 3, '#e8e4da');
  prect(c, x + 4, y + 8, 3, 1, '#2a6aff'); prect(c, x + 8, y + 8, 4, 1, '#d6a020');
}
function propParcels(c, x, y) {
  pellipse(c, x + 8, y + 14, 7, 1, 'rgba(0,0,0,0.35)');
  orect(c, x + 1, y + 8, 7, 6, '#b07a40'); orect(c, x + 8, y + 9, 7, 5, '#a06a3a');
  orect(c, x + 3, y + 3, 7, 5, '#c08a50');
  prect(c, x + 4, y + 3, 1, 5, '#d8c07a'); prect(c, x + 4, y + 8, 1, 6, '#d8c07a');
}
function propCharger(c, x, y) {
  orect(c, x + 3, y + 3, 10, 11, '#3a4050');
  prect(c, x + 3, y + 3, 10, 2, '#5a6070');
  orect(c, x + 5, y + 6, 6, 4, '#14141a');
  prect(c, x + 6, y + 7, Math.max(1, 4), 2, '#3fff8a');

}

// ---------- temas ----------
const THEMES = {
  hub: {
    bg: '#14151a', ambient: 'sparks', tint: 'rgba(200,150,40,0.06)', item: 'packet',
    floor(c, x, y, r) {
      prect(c, x, y, 16, 16, '#4c4c56');
      speck(c, x, y, r, ['#54545e', '#44444e', '#5a5a64'], 12);
      if (r() < 0.06) prect(c, x, y + 7, 16, 2, '#c9a227');
    },
    deco(c, x, y, r) {
      const k = r();
      if (k < 0.45) { pc(c, x + 8, y + 8, 7, '#3a3a44'); pring(c, x + 8, y + 8, 7, '#c9a227'); prect(c, x + 5, y + 5, 1, 7, '#ffd040'); prect(c, x + 10, y + 5, 1, 7, '#ffd040'); prect(c, x + 5, y + 8, 6, 1, '#ffd040'); }
      else if (k < 0.75) { prect(c, x + 3, y + 7, 9, 2, '#e8e8ee'); prect(c, x + 11, y + 6, 2, 4, '#e8e8ee'); }
      else { pellipse(c, x + 8, y + 9, 5, 3, '#2a2a30'); }
    },
    wallTop(c, x, y, r) {
      prect(c, x, y, 16, 16, '#4a4038');
      for (let i = 0; i < 3; i++) orect(c, x + 1 + i * 5, y + 3 + Math.floor(r() * 6), 4, 4, pick(['#b07a40', '#c08a50', '#8a5a2b']));
    },
    wallFront(c, x, y, r) {
      prect(c, x, y, 16, 16, '#2a2622');
      prect(c, x, y, 16, 1, '#6a5a48');
      prect(c, x, y + 7, 16, 1, '#6a5a48'); prect(c, x, y + 14, 16, 2, '#1a1612');
      for (let i = 0; i < 3; i++) { orect(c, x + 1 + i * 5, y + 2, 4, 4, pick(['#b07a40', '#c08a50'])); orect(c, x + 1 + i * 5, y + 9, 4, 4, pick(['#a06a3a', '#d09a58'])); }
    },
    props: [propParcels, propCrate, propCharger, propParcels],
  },
  square: {
    bg: '#1a1820', ambient: 'glow', tint: 'rgba(40,40,80,0.08)', item: 'glasses',
    floor(c, x, y, r) {
      // calçadão de pedras portuguesas em ondas
      prect(c, x, y, 16, 16, '#e4dfd2');
      for (let i = 0; i < 16; i++) {
        const wy = Math.round(Math.sin(((x + i) / 32) * Math.PI) * 4);
        prect(c, x + i, y + 6 + wy, 1, 4, '#2a2a30');
      }
      speck(c, x, y, r, ['#cfc9bb', '#f2eee4', '#3a3a40'], 10);
    },
    deco(c, x, y, r) {
      const k = r();
      if (k < 0.5) { pc(c, x + 8, y + 8, 5, '#3a3d4e'); pc(c, x + 8, y + 8, 4, '#262836'); }
      else { prect(c, x + 2, y + 2, 12, 12, '#3a6a3a'); speck(c, x + 2, y + 2, r, ['#4a8a4a', '#2a5a2a'], 14, 12, 12); }
    },
    wallTop(c, x, y, r) {
      prect(c, x, y, 16, 16, '#4a4658');
      speck(c, x, y, r, ['#545066', '#403c4e'], 10);
      if (r() < 0.12) { orect(c, x + 5, y + 5, 6, 4, '#e8e8ee'); prect(c, x + 6, y + 6, 1, 1, '#ff2a4d'); }
    },
    wallFront(c, x, y, r) {
      prect(c, x, y, 16, 16, '#3a3648');
      prect(c, x, y, 16, 1, '#5a566a');
      if (r() < 0.4) { orect(c, x + 2, y + 3, 12, 6, '#14141a'); prect(c, x + 3, y + 4, 10, 4, pick(['#2a6aff', '#ff7ad9', '#ffd040'])); }
      else { prect(c, x + 2, y + 3, 5, 6, '#ffd890'); prect(c, x + 9, y + 3, 5, 6, '#1a1826'); }
      if (r() < 0.25) { orect(c, x + 10, y + 10, 5, 3, '#e8e8ee'); prect(c, x + 11, y + 11, 1, 1, '#ff2a4d'); }
      prect(c, x, y + 14, 16, 2, '#24202e');
    },
    props: [propBench, propPost, propKiosk, propPlant],
  },
  smart: {
    bg: '#16131c', ambient: 'glow', tint: 'rgba(120,60,200,0.07)', item: 'fuse',
    floor(c, x, y, r) {
      // piso de madeira (tacos)
      prect(c, x, y, 16, 16, '#6a4a32');
      for (let i = 0; i < 4; i++) {
        prect(c, x, y + i * 4, 16, 1, '#5a3e2a');
        prect(c, x + ((i * 7 + Math.floor(r() * 3)) % 16), y + i * 4, 1, 4, '#5a3e2a');
      }
      speck(c, x, y, r, ['#74523a', '#62442e'], 8);
    },
    deco(c, x, y, r) {
      const k = r();
      if (k < 0.45) { prect(c, x + 2, y + 2, 12, 12, '#3a5a8a'); prect(c, x + 3, y + 3, 10, 10, '#4a6a9a'); } // tapete
      else if (k < 0.75) { pellipse(c, x + 8, y + 8, 6, 3, 'rgba(255,240,180,0.18)'); } // luz no chão
      else { prect(c, x + 3, y + 7, 10, 2, '#2a2a34'); prect(c, x + 3, y + 7, 2, 2, '#40f0ff'); } // cabo
    },
    wallTop(c, x, y, r) {
      prect(c, x, y, 16, 16, '#d8d4e0');
      prect(c, x + 1, y + 1, 14, 14, '#c8c4d4');
      if (r() < 0.15) prect(c, x + 6, y + 6, 4, 4, r() < 0.5 ? '#40f0ff' : '#ffd040');
    },
    wallFront(c, x, y, r) {
      prect(c, x, y, 16, 16, '#a8a4b8');
      prect(c, x, y, 16, 1, '#e8e4f0');
      prect(c, x, y + 13, 16, 3, '#6a6680');
      if (r() < 0.35) { orect(c, x + 5, y + 4, 6, 5, '#14141a'); prect(c, x + 6, y + 5, 4, 3, r() < 0.5 ? '#40f0ff' : '#3fff8a'); } // painel smart
    },
    props: [propSofa, propSpeaker, propTV, propPlant],
  },
  city: {
    bg: '#14121c', ambient: 'rain', tint: 'rgba(30,50,140,0.10)', item: 'battery',
    floor(c, x, y, r) {
      prect(c, x, y, 16, 16, '#2b2d3a');
      speck(c, x, y, r, ['#30334a', '#25273a', '#363950'], 12);
      if (r() < 0.08) { c.fillStyle = '#1b1c26'; let cx = x + 2 + Math.floor(r() * 12), cy = y + 2; for (let i = 0; i < 9; i++) { c.fillRect(cx, cy, 1, 1); cx += Math.floor(r() * 3) - 1; cy++; } }
    },
    deco(c, x, y, r) {
      const k = r();
      if (k < 0.35) { prect(c, x + 3, y + 7, 10, 2, '#a8872a'); }
      else if (k < 0.65) { pellipse(c, x + 8, y + 9, 6, 3, '#243a5a'); prect(c, x + 5, y + 8, 3, 1, '#4a7ab0'); }
      else { pc(c, x + 8, y + 8, 5, '#3a3d4e'); pc(c, x + 8, y + 8, 4, '#262836'); prect(c, x + 5, y + 8, 7, 1, '#3a3d4e'); }
    },
    wallTop(c, x, y, r) {
      prect(c, x, y, 16, 16, '#3b3552');
      speck(c, x, y, r, ['#433c5e', '#342f49'], 14);
      if (r() < 0.12) { orect(c, x + 4, y + 4, 6, 5, '#5a5470'); prect(c, x + 5, y + 5, 4, 1, '#7a7490'); }
    },
    wallFront(c, x, y, r) {
      prect(c, x, y, 16, 16, '#262139');
      prect(c, x, y, 16, 1, '#4c4570');
      prect(c, x, y + 14, 16, 2, '#1a1629');
      for (const wx of [2, 9]) {
        const lit = r() < 0.35;
        const col = lit ? pick(['#ff3ea5', '#3ff0ff', '#ffd23f']) : '#151221';
        prect(c, wx + x, y + 3, 5, 4, col);
        prect(c, wx + x, y + 9, 5, 3, r() < 0.3 ? col : '#151221');
      }
    },
    props: [propCar, propBarrel, propTrash, propCar],
  },
  factory: {
    bg: '#16181d', ambient: 'sparks', tint: 'rgba(140,80,20,0.08)', item: 'chip',
    floor(c, x, y, r) {
      prect(c, x, y, 16, 16, '#3d434d');
      prect(c, x, y, 16, 1, '#2f343c'); prect(c, x, y, 1, 16, '#2f343c');
      prect(c, x + 1, y + 1, 15, 1, '#4a515c');
      prect(c, x + 2, y + 2, 1, 1, '#5a616d'); prect(c, x + 13, y + 2, 1, 1, '#5a616d');
      prect(c, x + 2, y + 13, 1, 1, '#5a616d'); prect(c, x + 13, y + 13, 1, 1, '#5a616d');
      speck(c, x, y, r, ['#383e47', '#424852'], 6);
    },
    deco(c, x, y, r) {
      const k = r();
      if (k < 0.4) { for (let i = 0; i < 4; i++) { prect(c, x + i * 4, y + 6, 2, 4, '#d9a320'); prect(c, x + i * 4 + 2, y + 6, 2, 4, '#14101c'); } }
      else if (k < 0.7) { prect(c, x + 2, y + 2, 12, 12, '#25292f'); for (let i = 0; i < 6; i++) prect(c, x + 3 + i * 2, y + 3, 1, 10, '#3d434d'); }
      else { pellipse(c, x + 8, y + 9, 5, 3, '#1c1a1e'); prect(c, x + 6, y + 8, 2, 1, '#3a3050'); }
    },
    wallTop(c, x, y, r) {
      prect(c, x, y, 16, 16, '#4a4f5a');
      speck(c, x, y, r, ['#555b67', '#40454f'], 10);
      if (r() < 0.5) { prect(c, x, y + 6, 16, 3, '#6a5a3a'); prect(c, x, y + 6, 16, 1, '#8a7a4a'); }
    },
    wallFront(c, x, y, r) {
      prect(c, x, y, 16, 16, '#2c3038');
      prect(c, x, y, 16, 1, '#5a616d');
      for (let i = 0; i < 3; i++) prect(c, x + 3, y + 4 + i * 2, 10, 1, '#1c1f25');
      prect(c, x + 12, y + 11, 2, 2, r() < 0.5 ? '#ff8a20' : '#3fff8a');
      prect(c, x, y + 14, 16, 2, '#1c1f25');
    },
    props: [propCrate, propToxic, propMachine, propCrate],
  },
  forest: {
    bg: '#0c1610', ambient: 'fireflies', tint: 'rgba(20,120,80,0.08)', item: 'seed',
    floor(c, x, y, r) {
      prect(c, x, y, 16, 16, '#1f3b2a');
      speck(c, x, y, r, ['#26472f', '#1a3224', '#2b5236'], 16);
    },
    deco(c, x, y, r) {
      const k = r();
      if (k < 0.4) { const yy = y + 8; prect(c, x, yy, 16, 1, '#1d6a52'); prect(c, x + 7, yy - 4, 1, 4, '#1d6a52'); prect(c, x + 7, yy - 5, 2, 2, '#3fffb0'); }
      else if (k < 0.75) { for (let i = 0; i < 4; i++) { const fx = x + 2 + Math.floor(r() * 12), fy = y + 2 + Math.floor(r() * 12); prect(c, fx, fy, 1, 1, pick(['#ff7ad9', '#ffe060', '#7affe0'])); prect(c, fx, fy + 1, 1, 1, '#2b6b3a'); } }
      else { prect(c, x + 6, y + 9, 1, 3, '#d8d0c0'); pellipse(c, x + 6, y + 8, 3, 1, '#7a60ff'); prect(c, x + 10, y + 11, 1, 2, '#d8d0c0'); pellipse(c, x + 10, y + 10, 2, 1, '#3fffb0'); }
    },
    wallTop(c, x, y, r) {
      prect(c, x, y, 16, 16, '#14301f');
      for (let i = 0; i < 4; i++) pc(c, x + 3 + Math.floor(r() * 10), y + 3 + Math.floor(r() * 10), 3, pick(['#1d4a2c', '#18402a', '#235a34']));
      if (r() < 0.4) prect(c, x + Math.floor(r() * 14), y + Math.floor(r() * 14), 1, 1, '#7affe0');
    },
    wallFront(c, x, y, r) {
      prect(c, x, y, 16, 16, '#14301f');
      pc(c, x + 8, y + 3, 6, '#1d4a2c');
      prect(c, x + 5, y + 6, 6, 10, '#3b2a20');
      prect(c, x + 6, y + 6, 1, 10, '#5a4030');
      prect(c, x + 9, y + 9, 1, 3, '#2a1c14');
      prect(c, x + 7, y + 12, 2, 1, '#3fffb0');
    },
    props: [propBush, propRock, propCrystal, propBush],
  },
  core: {
    bg: '#07080e', ambient: 'data', tint: 'rgba(120,10,40,0.08)', item: 'key',
    floor(c, x, y, r) {
      prect(c, x, y, 16, 16, '#12141f');
      prect(c, x, y, 16, 1, '#1d2640'); prect(c, x, y, 1, 16, '#1d2640');
      if (r() < 0.25) prect(c, x, y, 1, 1, '#2ad0ff');
      speck(c, x, y, r, ['#161a28', '#10121b'], 6);
    },
    deco(c, x, y, r) {
      const k = r();
      if (k < 0.5) { prect(c, x + 2, y + 2, 12, 12, '#0f2a3a'); prect(c, x + 3, y + 3, 10, 10, '#123a50'); prect(c, x + 7, y + 3, 2, 10, '#1a6080'); }
      else { prect(c, x + 2, y + 2, 12, 12, '#2a0f18'); for (let i = 0; i < 3; i++) prect(c, x + 3 + i * 4, y + 7, 2, 2, '#a01a3a'); }
    },
    wallTop(c, x, y, r) {
      prect(c, x, y, 16, 16, '#3a4466');
      prect(c, x + 1, y + 1, 14, 14, '#2c3350');
      prect(c, x + 2, y + 7, 12, 2, '#232a42');
      if (r() < 0.35) prect(c, x + 3 + Math.floor(r() * 10), y + 3 + Math.floor(r() * 10), 2, 2, '#2ad0ff');
    },
    wallFront(c, x, y, r) {
      prect(c, x, y, 16, 16, '#181c28');
      prect(c, x, y, 16, 1, '#3a4258');
      for (let i = 0; i < 6; i++) {
        prect(c, x + 2, y + 2 + i * 2, 12, 1, '#10131c');
        if (r() < 0.6) prect(c, x + 3 + Math.floor(r() * 10), y + 2 + i * 2, 1, 1, pick(['#3fff8a', '#ff3a5a', '#40c0ff', '#ffd23f']));
      }
    },
    props: [propServer, propTerminal, propServer, propMachine],
  },
};

// ---------- gerador ----------
function generateLevel(phase) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const res = tryGenerate(phase, phase.seed + attempt * 7919);
    if (res) return res;
  }
  throw new Error('Falha ao gerar a fase');
}

function tryGenerate(phase, seed) {
  const rnd = mulberry32(seed);
  const MW = 70, MH = 36;
  const g = new Uint8Array(MW * MH).fill(1);
  const AX = MW - 23;          // início do interior da arena
  const gy = Math.floor(MH / 2);
  const mainR = AX - 3;        // última coluna da área principal
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) g[y * MW + x] = v; };
  const get = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH ? 1 : g[y * MW + x]);

  for (let y = 1; y < MH - 1; y++) for (let x = 1; x <= mainR; x++) set(x, y, 0);

  // prédios / blocos
  const nB = 18 + Math.floor(rnd() * 6);
  for (let i = 0; i < nB; i++) {
    const w = 2 + Math.floor(rnd() * 5), h = 2 + Math.floor(rnd() * 4);
    const x = 2 + Math.floor(rnd() * (mainR - w - 2));
    const y = 2 + Math.floor(rnd() * (MH - h - 3));
    if (x < 10 && Math.abs(y + h / 2 - gy) < 6) continue;
    if (x + w > mainR - 6 && Math.abs(y + h / 2 - gy) < 5) continue;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) set(xx, yy, 1);
  }
  // objetos soltos
  for (let i = 0; i < 50; i++) {
    const x = 1 + Math.floor(rnd() * mainR), y = 1 + Math.floor(rnd() * (MH - 2));
    if (x < 7 && Math.abs(y - gy) < 3) continue;
    if (x > mainR - 6 && Math.abs(y - gy) < 3) continue;
    if (get(x, y) === 0) set(x, y, 2);
  }
  // corredor até o portão
  for (let x = mainR - 1; x <= AX - 2; x++) for (let y = gy - 1; y <= gy + 1; y++) set(x, y, 0);
  for (let y = gy - 1; y <= gy + 1; y++) set(AX - 1, y, 3);
  // arena
  const arena = { x0: AX, x1: MW - 2, y0: gy - 6, y1: gy + 5 };
  for (let y = arena.y0; y <= arena.y1; y++) for (let x = arena.x0; x <= arena.x1; x++) set(x, y, 0);
  for (const [px, py] of [[AX + 4, gy - 3], [AX + 4, gy + 2], [MW - 6, gy - 3], [MW - 6, gy + 2]]) set(px, py, 1);

  // flood fill a partir do início
  const sx = 3, sy = gy;
  const D = new Int32Array(MW * MH).fill(-1);
  const q = [sy * MW + sx]; D[q[0]] = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const i = q[qi], x = i % MW, y = (i / MW) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, v = get(nx, ny);
      const ni = ny * MW + nx;
      if ((v === 0 || v === 3) && D[ni] < 0) { D[ni] = D[i] + 1; q.push(ni); }
    }
  }
  if (D[gy * MW + (AX - 2)] < 0) return null;
  // áreas inalcançáveis viram parede
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x <= mainR; x++) if (get(x, y) === 0 && D[y * MW + x] < 0) set(x, y, 1);

  // candidatos
  const cands = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x <= mainR; x++) {
    const i = y * MW + x;
    if (g[i] === 0 && D[i] >= 0) cands.push({ x, y, d: D[i] });
  }
  // itens bem espalhados
  const chosen = [{ x: sx, y: sy }];
  const items = [];
  for (let k = 0; k < phase.need; k++) {
    let best = null, bestScore = -1;
    for (let t = 0; t < 200; t++) {
      const c = cands[Math.floor(rnd() * cands.length)];
      if (c.d < 12) continue;
      if (c.x > mainR - 3 && Math.abs(c.y - gy) < 3) continue;
      let md = 1e9;
      for (const o of chosen) md = Math.min(md, Math.hypot(o.x - c.x, o.y - c.y));
      if (md > bestScore) { bestScore = md; best = c; }
    }
    if (!best) return null;
    chosen.push(best); items.push(best);
  }
  // inimigos
  const weights = Object.entries(phase.mix);
  const total = weights.reduce((a, [, w]) => a + w, 0);
  const enemies = [];
  let tries = 0;
  while (enemies.length < phase.enemies && tries++ < 3000) {
    const c = cands[Math.floor(rnd() * cands.length)];
    if (Math.hypot(c.x - sx, c.y - sy) < 11) continue;
    if (enemies.some((e) => Math.hypot(e.x - c.x, e.y - c.y) < 2.5)) continue;
    let r = rnd() * total, type = weights[0][0];
    for (const [t, w] of weights) { if (r < w) { type = t; break; } r -= w; }
    enemies.push({ x: c.x, y: c.y, type });
  }
  // kits de reparo
  const health = [];
  for (let k = 0; k < 3; k++) {
    const c = cands[Math.floor(rnd() * cands.length)];
    if (c.d > 8) health.push(c);
  }

  return { w: MW, h: MH, g, AX, gy, arena, start: { x: sx, y: sy }, items, enemies, health, seed };
}

function bakeLevel(L, themeName) {
  const th = THEMES[themeName];
  const rnd = mulberry32(L.seed * 3 + 7);
  const [cv, c] = makeCanvas(L.w * T, L.h * T);
  const get = (x, y) => (x < 0 || y < 0 || x >= L.w || y >= L.h ? 1 : L.g[y * L.w + x]);
  for (let y = 0; y < L.h; y++) {
    for (let x = 0; x < L.w; x++) {
      const v = get(x, y), px = x * T, py = y * T;
      if (v === 1) {
        if (get(x, y + 1) !== 1) th.wallFront(c, px, py, rnd);
        else th.wallTop(c, px, py, rnd);
      } else {
        th.floor(c, px, py, rnd);
        if (v === 0 && rnd() < 0.07) th.deco(c, px, py, rnd);
        if (v === 2) th.props[Math.floor(rnd() * th.props.length)](c, px, py, rnd);
        // sombra embaixo de paredes
        if (get(x, y - 1) === 1) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(px, py, 16, 4); }
      }
    }
  }
  // marcação da arena
  const A = L.arena;
  const acx = ((A.x0 + A.x1 + 1) / 2) * T, acy = ((A.y0 + A.y1 + 1) / 2) * T;
  pring(c, acx, acy, 70, 'rgba(255,60,90,0.35)', 2);
  pring(c, acx, acy, 40, 'rgba(255,60,90,0.25)', 1);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    pline(c, acx + Math.cos(a) * 44, acy + Math.sin(a) * 44, acx + Math.cos(a) * 66, acy + Math.sin(a) * 66, 'rgba(255,60,90,0.25)');
  }
  // placa de aviso perto do portão
  const sxp = (L.AX - 2) * T, syp = (L.gy - 2) * T;
  orect(c, sxp + 2, syp + 4, 12, 8, '#d9a320');
  prect(c, sxp + 7, syp + 5, 2, 4, '#14101c'); prect(c, sxp + 7, syp + 10, 2, 1, '#14101c');
  L.canvas = cv;
}
