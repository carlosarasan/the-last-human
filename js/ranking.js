// =====================================================
// Ranking de quem zera mais rápido (local + online opcional)
// =====================================================
const Ranking = {
  KEY: 'tlh_ranking',
  // nomes ofensivos não entram no ranking público
  PROIBIDOS: ['PORRA', 'CARALH', 'BUCET', 'BOCET', 'PUTA', 'PUTO', 'MERDA', 'FODA', 'FODE', 'FUDE', 'CUZAO', 'CUZÃO', 'ARROMBAD', 'VIAD', 'BICHA', 'XOXOT', 'PIROCA', 'BOSTA', 'CORNO', 'VAGABUND', 'PIRANHA', 'RETARDAD', 'MACACO', 'NAZI', 'HITLER', 'FDP', 'VTNC', 'PQP', 'KCT', 'FUCK', 'SHIT', 'BITCH', 'DICK', 'NIGG'],
  limparNome(nome) {
    const n = String(nome || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/0/g, 'O').replace(/1/g, 'I').replace(/3/g, 'E').replace(/4/g, 'A').replace(/5/g, 'S').replace(/[^A-Z]/g, '');
    const limpo = this.PROIBIDOS.map((p) => p.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    return limpo.some((p) => n.includes(p)) ? 'HUMANO' : String(nome).trim().slice(0, 10);
  },
  online() { return !!(RANKING_ONLINE.url && RANKING_ONLINE.chave); },

  local() {
    try { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); } catch (e) { return []; }
  },
  saveLocal(entry) {
    const list = this.local();
    list.push(entry);
    list.sort((a, b) => a.tempo - b.tempo);
    try { localStorage.setItem(this.KEY, JSON.stringify(list.slice(0, 10))); } catch (e) { }
  },

  headers() {
    const h = { apikey: RANKING_ONLINE.chave, 'Content-Type': 'application/json' };
    // chaves antigas (JWT "anon") também vão no Authorization; as novas "sb_publishable_" só no apikey
    if (!RANKING_ONLINE.chave.startsWith('sb_')) h.Authorization = 'Bearer ' + RANKING_ONLINE.chave;
    return h;
  },
  async send(entry) {
    if (!this.online()) return false;
    try {
      const r = await fetch(RANKING_ONLINE.url.replace(/\/$/, '') + '/rest/v1/ranking', {
        method: 'POST',
        headers: Object.assign({ Prefer: 'return=minimal' }, this.headers()),
        body: JSON.stringify({ nome: entry.nome, heroi: entry.heroi, tempo: Math.round(entry.tempo), robos: entry.robos, final: entry.final }),
      });
      return r.ok;
    } catch (e) { return false; }
  },
  async top() {
    if (!this.online()) return null;
    try {
      const r = await fetch(RANKING_ONLINE.url.replace(/\/$/, '') + '/rest/v1/ranking?select=nome,heroi,tempo,robos,final&order=tempo.asc&limit=10', { headers: this.headers() });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) { return null; }
  },
};

function formatTime(sec) {
  sec = Math.max(0, Math.round(sec));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}
