// Prancheta — motor do jogo (compartilhado entre o servidor e o site)
export const TEAMS = [['ATL','Atlanta','Hawks','L','#e03a3e','#c1d32f'],['BOS','Boston','Celtics','L','#007a33','#ba9653'],['BKN','Brooklyn','Nets','L','#111111','#ffffff'],['CHA','Charlotte','Hornets','L','#1d1160','#00788c'],['CHI','Chicago','Bulls','L','#ce1141','#111111'],['CLE','Cleveland','Cavaliers','L','#860038','#fdbb30'],['DET','Detroit','Pistons','L','#c8102e','#1d42ba'],['IND','Indiana','Pacers','L','#002d62','#fdbb30'],['MIA','Miami','Heat','L','#98002e','#f9a01b'],['MIL','Milwaukee','Bucks','L','#00471b','#eee1c6'],['NYK','New York','Knicks','L','#006bb6','#f58426'],['ORL','Orlando','Magic','L','#0077c0','#c4ced4'],['PHI','Philadelphia','76ers','L','#006bb6','#ed174c'],['TOR','Toronto','Raptors','L','#ce1141','#a1a1a4'],['WAS','Washington','Wizards','L','#002b5c','#e31837'],['DAL','Dallas','Mavericks','O','#00538c','#b8c4ca'],['DEN','Denver','Nuggets','O','#0e2240','#fec524'],['GSW','Golden State','Warriors','O','#1d428a','#ffc72c'],['HOU','Houston','Rockets','O','#ce1141','#c4ced4'],['LAC','LA','Clippers','O','#c8102e','#1d428a'],['LAL','Los Angeles','Lakers','O','#552583','#fdb927'],['MEM','Memphis','Grizzlies','O','#5d76a9','#12173f'],['MIN','Minnesota','Timberwolves','O','#0c2340','#78be20'],['NOP','New Orleans','Pelicans','O','#0c2340','#c8102e'],['OKC','Oklahoma City','Thunder','O','#007ac1','#ef3b24'],['PHX','Phoenix','Suns','O','#1d1160','#e56020'],['POR','Portland','Trail Blazers','O','#e03a3e','#111111'],['SAC','Sacramento','Kings','O','#5a2d81','#63727a'],['SAS','San Antonio','Spurs','O','#111111','#c4ced4'],['UTA','Utah','Jazz','O','#3e2680','#111111']];
export const CONF = { L: 'Leste', O: 'Oeste' };
export const AT = ['arr','med','int','pas','reb','def','fis'];
export const ATN = { arr:'Arremesso de 3', med:'Meia distância', int:'Finalização', pas:'Passe', reb:'Rebote', def:'Defesa', fis:'Físico' };
export const POSW = { PG:{arr:2,med:1.5,int:1,pas:3,reb:.3,def:1.5,fis:1}, SG:{arr:3,med:2,int:1.2,pas:1.2,reb:.4,def:1.5,fis:1}, SF:{arr:2,med:1.6,int:1.6,pas:1,reb:1,def:2,fis:1.2}, PF:{arr:1,med:1.2,int:2.4,pas:.7,reb:2.4,def:1.8,fis:1.5}, C:{arr:.4,med:.8,int:2.8,pas:.6,reb:3,def:2.4,fis:1.5} };
export const ATK = { equil:{n:'Equilibrado',d:'Mistura arremesso, meia distância e infiltração. Base pra comparar.',mix:[.36,.22,.42]}, chuva:{n:'Chuva de três',d:'Quadra espaçada e bola de três no primeiro espaço. Pede arremessadores.',mix:[.52,.12,.36]}, pnr:{n:'Pick-and-roll',d:'Armador e pivô no corta-luz. Gera bandejas e assistências; pede bom armador e pivô que finalize.',mix:[.32,.2,.48]}, garrafao:{n:'Jogo no garrafão',d:'Bola no pivô e ataque à cesta. Bom com grandalhões, sofre contra zona.',mix:[.24,.18,.58]}, iso:{n:'Isolação na estrela',d:'Abre a quadra e deixa a estrela resolver. Rende com um craque; os outros somem.',mix:[.33,.32,.35]} };
export const DEF = { ind:{n:'Individual',d:'Cada um marca o seu. Sólida quando o time defende bem.'}, zona:{n:'Zona 2-3',d:'Fecha o garrafão e esconde defensores fracos, mas cede bolas de três.'}, press:{n:'Pressão quadra toda',d:'Marcação desde a saída de bola. Força erros, mas cansa e cede bandejas quando é furada.'} };
export const PACE = { lento:{n:'Lento',v:92}, normal:{n:'Normal',v:100}, rapido:{n:'Acelerado',v:108} };
export const CAP = 190, DEADLINE = 0.7;
let rnd = Math.random;
const uerr = m => { const e = new Error(m); e.user = true; throw e; };
export const setRng = f => { rnd = f; };
const ri = (a, b) => Math.floor(a + rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wpick = (a, w) => { let t = 0; for (const x of w) t += x; let r = rnd() * t; for (let i = 0; i < a.length; i++) { r -= w[i]; if (r <= 0) return a[i]; } return a[a.length - 1]; };
export const avg = (a, f) => a.length ? a.reduce((x, y) => x + f(y), 0) / a.length : 0;
export const ovr = p => { const w = POSW[p.pos]; let a = 0, b = 0; for (const k of AT) { a += p[k] * w[k]; b += w[k]; } return Math.round(a / b); };
export const sal = p => Math.round(Math.max(1.2, Math.pow(clamp(p.ovr - 58, 0, 40) / 36, 2.3) * 52) * 10) / 10;
const zs = () => ({ gp: 0, min: 0, pts: 0, reb: 0, ast: 0 });
const short = n => { const s = n.split(' '); return s.length > 1 ? s[0][0] + '. ' + s.slice(1).join(' ') : n; };
export const label = st => `${st.year}-${String((st.year + 1) % 100).padStart(2, '0')}`;

/* ---------- criação da liga ---------- */
function mkPlayer(st, o) { const p = { id: st.nid++, name: o.name, sn: short(o.name), pos: o.pos, age: o.age, cond: 100, inj: 0, mood: 65, s: zs() }; for (const k of AT) p[k] = o[k]; p.ovr = ovr(p); p.sal = sal(p); return p; }
export function newLeagueState(seed, cfg) {
  const st = { v: 1, year: 2026, phase: 'lobby', day: 0, nid: 1, cfg, teams: {}, fa: [], news: [], po: null, press: {}, trades: [], next: null, sched: [], champ: null, source: seed.source };
  for (const [abbr, city, name, conf, c1, c2] of TEAMS) {
    const t = { abbr, city, name, conf, c1, c2, players: (seed.teams[abbr] || []).map(o => mkPlayer(st, o)), order: [], min: {}, tac: { pace: pick(['normal','normal','lento','rapido']), atk: 'equil', def: 'ind' }, w: 0, l: 0, pf: 0, pa: 0, res: [], human: null, mgr: null };
    autoRot(t); aiTactics(t); st.teams[abbr] = t;
  }
  st.fa = seed.fa.map(o => mkPlayer(st, o));
  news(st, 'Liga', `Liga criada com os elencos oficiais da temporada ${label(st)}.`);
  return st;
}
export function autoRot(t) {
  const M = [36, 34, 32, 30, 28, 22, 18, 14, 10, 8, 8];
  const ps = t.players.slice().sort((a, b) => (a.inj ? 1 : 0) - (b.inj ? 1 : 0) || b.ovr - a.ovr);
  t.order = ps.map(p => p.id); t.min = {};
  ps.forEach((p, k) => t.min[p.id] = p.inj ? 0 : (M[k] || 0));
  const h = ps.filter(p => !p.inj); let tot = Object.values(t.min).reduce((a, b) => a + b, 0), k = 0;
  while (tot < 240 && h.length) { t.min[h[k % h.length].id] += 2; tot += 2; k++; }
}
export function fixRot(t) {
  const ids = new Set(t.players.map(p => p.id));
  t.order = t.order.filter(id => ids.has(id));
  for (const p of t.players) if (!t.order.includes(p.id)) { t.order.push(p.id); t.min[p.id] = 0; }
  for (const k in t.min) if (!ids.has(+k)) delete t.min[k];
}
export function fitOf(t, kind, k) {
  const byId = Object.fromEntries(t.players.map(p => [p.id, p]));
  const rot = t.order.map(id => byId[id]).filter(p => p && !p.inj && (t.min[p.id] || 0) > 0).slice(0, 8), A = f => avg(rot, f);
  if (!rot.length) return 0; const mx = (ps, f) => Math.max(0, ...ps.map(f));
  const r = kind === 'a' ? { chuva: A(p => p.arr) >= 80 ? 1 : A(p => p.arr) < 72 ? -1 : 0, garrafao: A(p => (p.int + p.reb) / 2) >= 82 ? 1 : A(p => (p.int + p.reb) / 2) < 74 ? -1 : 0, pnr: mx(rot.filter(p => p.pos === 'PG'), p => p.pas) >= 88 && mx(rot.filter(p => p.pos === 'C' || p.pos === 'PF'), p => p.int) >= 84 ? 1 : mx(rot.filter(p => p.pos === 'PG'), p => p.pas) < 78 ? -1 : 0, iso: mx(rot, p => p.ovr) >= 90 ? 1 : mx(rot, p => p.ovr) < 84 ? -1 : 0 }[k]
    : { ind: A(p => p.def) >= 82 ? 1 : A(p => p.def) < 73 ? -1 : 0, zona: A(p => p.def) < 76 ? 1 : 0, press: A(p => p.fis) >= 82 ? 1 : A(p => p.fis) < 73 ? -1 : 0 }[k];
  return r || 0;
}
function aiTactics(t) {
  const a = Object.keys(ATK).filter(k => k !== 'equil').map(k => [k, fitOf(t, 'a', k) + rnd() * .9]).sort((x, y) => y[1] - x[1])[0];
  t.tac.atk = a[1] > 1 ? a[0] : 'equil';
  const d = Object.keys(DEF).map(k => [k, fitOf(t, 'd', k) + rnd() * .9 + (k === 'ind' ? .4 : 0)]).sort((x, y) => y[1] - x[1])[0];
  t.tac.def = d[0];
}
export const str = t => Math.round(avg(t.players.filter(p => !p.inj).sort((a, b) => b.ovr - a.ovr).slice(0, 8), p => p.ovr));
export const pay = t => Math.round(t.players.reduce((a, p) => a + p.sal, 0) * 10) / 10;
export function news(st, tag, txt, team) { st.news.unshift({ at: new Date().toISOString(), day: st.day, tag, txt, team: team || null }); st.news = st.news.slice(0, 120); }
export const pById = (st, id) => { for (const t of Object.values(st.teams)) for (const p of t.players) if (p.id === id) return p; return st.fa.find(p => p.id === id); };
export const teamOf = (st, id) => Object.values(st.teams).find(t => t.players.some(p => p.id === id));

/* ---------- calendário ---------- */
export function mkSched(abbrs, rounds) {
  const n = abbrs.length; let a = abbrs.slice().sort(() => rnd() - .5); const R = [];
  for (let r = 0; r < n - 1; r++) { const g = []; for (let i = 0; i < n / 2; i++) { let h = a[i], w = a[n - 1 - i]; if ((r + i) % 2) [h, w] = [w, h]; g.push([h, w]); } R.push(g); a = [a[0], a[n - 1], ...a.slice(1, n - 1)]; }
  return rounds > n - 1 ? R.concat(R.map(g => g.map(([h, w]) => [w, h]))) : R;
}
export function slotTimes(cfg) { const n = cfg.gpd, a = cfg.h1 * 60, b = cfg.h2 * 60; return n <= 1 ? [a] : [...Array(n)].map((_, i) => Math.round(a + i * (b - a) / (n - 1))); }
export function nextSlot(cfg, fromMs) {
  const tzo = cfg.tzo ?? -180, day = 86400000, off = tzo * 60000;
  const mid = Math.floor((fromMs + off) / day) * day - off;
  for (let d = 0; d < 3; d++) for (const m of slotTimes(cfg)) { const t = mid + d * day + m * 60000; if (t > fromMs + 1000) return t; }
  return fromMs + day;
}
export function setObj(st, abbr) {
  const t = st.teams[abbr], rk = Object.values(st.teams).filter(x => x.conf === t.conf).sort((a, b) => str(b) - str(a)).indexOf(t) + 1;
  return rk <= 3 ? 2 : rk <= 6 ? 4 : rk <= 10 ? 7 : 10;
}
export function startSeason(st, nowMs) {
  st.phase = 'reg'; st.day = 0; st.po = null; st.champ = null;
  st.sched = mkSched(Object.keys(st.teams), st.cfg.rounds || 29);
  st.next = nextSlot(st.cfg, nowMs);
  for (const t of Object.values(st.teams)) if (t.human) t.mgr.obj = setObj(st, t.abbr);
  news(st, 'Liga', `Começa a temporada ${label(st)}: ${st.sched.length} rodadas, ${st.cfg.gpd} por dia. Playoffs com os 4 melhores de cada conferência.`);
}
export function claimTeam(st, abbr, uid) {
  const t = st.teams[abbr]; t.human = uid; t.mgr = { board: 60, fans: 60, obj: setObj(st, abbr) };
  for (const p of t.players) p.mood = 65;
  news(st, 'Clube', `${t.city} ${t.name} anuncia novo técnico. Meta da diretoria: terminar entre os ${t.mgr.obj} primeiros do ${CONF[t.conf]}.`, abbr);
}
export function releaseTeam(st, abbr, why) { const t = st.teams[abbr]; t.human = null; t.mgr = null; delete st.press[abbr]; autoRot(t); aiTactics(t); if (why) news(st, 'Clube', why, abbr); }

/* ---------- partida ---------- */
const pEnd = q => q <= 4 ? q * 720 : 2880 + (q - 4) * 300;
export function startGame(h, a) {
  const g = { T: [h, a], sc: [0, 0], qs: [[0, 0]], t: 0, q: 1, pos: rnd() < .5 ? 0 : 1, ev: [], shots: [], box: {}, on: [[], []], rem: [{}, {}], fat: [{}, {}], st: [[], []], done: false, lm: 0, orb: false };
  for (let s = 0; s < 2; s++) {
    const t = g.T[s]; fixRot(t); const ps = t.players.filter(p => !p.inj); let tot = ps.reduce((x, p) => x + (t.min[p.id] || 0), 0);
    if (tot < 20) { autoRot(t); tot = 240; }
    for (const p of ps) { g.rem[s][p.id] = (t.min[p.id] || 0) / tot * 14400; g.fat[s][p.id] = 0; }
    for (const p of t.players) g.box[p.id] = { sec: 0, pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, tov: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0 };
    const byId = Object.fromEntries(t.players.map(p => [p.id, p]));
    g.st[s] = t.order.map(id => byId[id]).filter(p => p && !p.inj && (t.min[p.id] || 0) > 0).slice(0, 5).map(p => p.id);
  }
  lineups(g); return g;
}
function lineups(g) {
  for (let s = 0; s < 2; s++) {
    const ps = g.T[s].players.filter(p => !p.inj), left = Math.max(60, 2880 - g.t), late = g.t > 2580 || g.q > 4, startQ = g.t < 360 || (g.t >= 1440 && g.t < 1800);
    const sc = p => (g.rem[s][p.id] || 0) / left + (g.on[s].includes(p) ? .12 : 0) - Math.max(0, (g.fat[s][p.id] || 0) - 9) * .025 + (g.st[s].includes(p.id) && (startQ || late) ? .6 : 0) + (late ? p.ovr / 200 : p.ovr / 2000) - ((g.rem[s][p.id] || 0) <= 0 && !late ? .4 : 0);
    g.on[s] = ps.sort((a, b) => sc(b) - sc(a)).slice(0, 5);
  }
}
function eff(g, s, p) { const f = g.fat[s][p.id] || 0; let m = (.86 + .14 * p.cond / 100) * (1 - Math.max(0, f - 7) * .012 * (1.4 - p.fis / 100)); if (g.T[s].human) m *= 1 + (p.mood - 60) * .0006; return clamp(m, .7, 1.06); }
export function clock(g) { const r = Math.max(0, pEnd(g.q) - g.t), m = Math.floor(r / 60), s = Math.floor(r % 60); return `${g.q <= 4 ? g.q + 'º' : 'OT' + (g.q - 4)} ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; }
function shotLoc(o, ty) { const bx = o === 0 ? 888 : 52, dir = o === 0 ? -1 : 1; const r = [245 + rnd() * 30, 90 + rnd() * 120, 8 + rnd() * 50][ty], th = (rnd() * 2 - 1) * 1.45; let x = bx + dir * r * Math.cos(th), y = 250 + r * Math.sin(th); if (ty === 0 && Math.abs(y - 250) > 218) { y = 250 + Math.sign(y - 250) * 226; x = bx + dir * rnd() * 110; } return { x: Math.round(x), y: Math.round(clamp(y, 14, 486)) }; }
function ev(g, s, txt, pts, sh) { g.ev.push(sh ? [clock(g), s, txt, pts, g.sc[0], g.sc[1], sh.x, sh.y, sh.m ? 1 : 0] : [clock(g), s, txt, pts, g.sc[0], g.sc[1]]); }
const K = { base: [.345, .40, .585], k: [.0055, .005, .006], d: .0045 };
function poss(g) {
  const o = g.pos, d = 1 - o, Tm = g.T[o], D = g.T[d], O = g.on[o], Dp = g.on[d], E = p => eff(g, o, p), ED = p => eff(g, d, p), at = Tm.tac.atk, df = D.tac.def;
  const dR = avg(Dp, p => p.def * ED(p)), star = O.reduce((b, p) => p.ovr > b.ovr ? p : b, O[0]);
  const tov = .125 + (75 - avg(O, p => p.pas * E(p))) * .0025 + (df === 'press' ? .04 : 0) + (at === 'iso' ? -.01 : 0);
  if (rnd() < tov) { const lp = wpick(O, O.map(p => 120 - p.pas)); g.box[lp.id].tov++; let txt = `${lp.sn} perde a bola`; if (rnd() < .55) { const st = wpick(Dp, Dp.map(p => p.def ** 2)); g.box[st.id].stl++; txt += ` · roubo de ${st.sn}`; } ev(g, o, txt, 0); g.pos = d; return; }
  const mix = ATK[at].mix.slice(); if (df === 'zona') { mix[0] *= 1.15; mix[2] *= .85; }
  const ty = wpick([0, 1, 2], mix), key = ['arr', 'med', 'int'][ty];
  const sh = wpick(O, O.map(p => Math.pow(p[key] * E(p) / 75, 1.1) * Math.pow(p.ovr / 75, 1.5) * (at === 'iso' && p === star ? 1.6 : 1)));
  let pr = K.base[ty] + (sh[key] * E(sh) - 75) * K.k[ty] - (dR - 75) * K.d;
  if (df === 'zona') pr += ty === 2 ? -.035 : ty === 0 ? .012 : 0; if (df === 'press' && ty === 2) pr += .03; if (at === 'pnr' && ty) pr += .015; if (at === 'garrafao' && ty === 2) pr += .012; if (at === 'iso') pr += sh === star ? .012 : -.012; if (o === 0) pr += .012;
  pr = clamp(pr, .15, .8); const foul = rnd() < [.03, .05, .15][ty], made = rnd() < pr, b = g.box[sh.id]; b.fga++; if (!ty) b.tpa++;
  const loc = shotLoc(o, ty); let pts = 0, txt;
  if (made) { pts = ty ? 2 : 3; b.fgm++; if (!ty) b.tpm++; txt = `${sh.sn} ${['acerta de três', 'acerta de média distância', pick(['converte a bandeja', 'enterra!', 'acerta o gancho', 'finaliza na infiltração'])][ty]}`;
    if (O.length > 1 && rnd() < [.85, .5, .55][ty] * (at === 'pnr' ? 1.12 : 1)) { const ot = O.filter(p => p !== sh), as = wpick(ot, ot.map(p => p.pas ** 2)); g.box[as.id].ast++; txt += ` (assist. ${as.sn})`; } }
  else { txt = `${sh.sn} erra ${['de três', 'de média distância', 'perto da cesta'][ty]}`; if (ty === 2 && !foul && rnd() < .2) { const bl = wpick(Dp, Dp.map(p => (p.def + p.reb) ** 2)); g.box[bl.id].blk++; txt = `Toco de ${bl.sn} em ${sh.sn}!`; } }
  let lastMiss = false;
  if (foul) { const n = made ? 1 : (ty ? 2 : 3), fp = clamp(.6 + (sh.arr + sh.med - 150) * .004, .5, .93); let k = 0; for (let i = 0; i < n; i++) { b.fta++; if (rnd() < fp) { k++; b.ftm++; } else if (i === n - 1) lastMiss = true; } pts += k; txt += made ? (k ? ' + falta e lance livre convertido' : ' + falta, mas erra o lance livre') : ` · sofre falta e faz ${k}/${n} nos lances livres`; }
  b.pts += pts; g.sc[o] += pts; g.qs[g.q - 1][o] += pts;
  if ((!made && !foul) || lastMiss) { const orb = .24 + (avg(O, p => p.reb) - avg(Dp, p => p.reb)) * .006;
    if (rnd() < orb) { const r = wpick(O, O.map(p => p.reb ** 2.5)); g.box[r.id].reb++; txt += ` · rebote ofensivo de ${r.sn}`; ev(g, o, txt, pts, { ...loc, m: made }); g.orb = true; return; }
    const r = wpick(Dp, Dp.map(p => p.reb ** 2.5)); g.box[r.id].reb++; txt += ` · rebote de ${r.sn}`; }
  ev(g, o, txt, pts, { ...loc, m: made }); g.pos = d;
}
export function step(g) {
  if (g.done) return; const end = pEnd(g.q), pace = (PACE[g.T[0].tac.pace].v + PACE[g.T[1].tac.pace].v) / 2;
  let dur = 2880 / (2 * pace) * (.55 + rnd() * .9); if (g.orb) { dur *= .5; g.orb = false; } dur = Math.max(1, Math.min(dur, end - g.t));
  for (let s = 0; s < 2; s++) { const pr = g.T[s].tac.def === 'press' ? 1.3 : 1; for (const p of g.T[s].players) { if (p.inj) continue; if (g.on[s].includes(p)) { g.box[p.id].sec += dur; g.rem[s][p.id] -= dur; g.fat[s][p.id] += dur / 60 * pr; } else g.fat[s][p.id] = Math.max(0, g.fat[s][p.id] - dur / 40); } }
  g.t += dur; poss(g);
  if (g.t >= end - .01) { g.t = end;
    if (g.q >= 4 && g.sc[0] !== g.sc[1]) { g.done = true; g.ev.push(['Final', -1, 'Fim de jogo', 0, g.sc[0], g.sc[1]]); return; }
    g.ev.push([clock(g), -1, g.q >= 4 ? 'Empate! Vamos para a prorrogação' : `Fim do ${g.q}º quarto`, 0, g.sc[0], g.sc[1]]); g.q++; g.qs.push([0, 0]); g.pos = g.q % 2 ? 0 : 1; lineups(g); g.lm = Math.floor(g.t / 60); }
  else if (Math.floor(g.t / 60) !== g.lm) { g.lm = Math.floor(g.t / 60); lineups(g); }
}
export const runAll = g => { let n = 0; while (!g.done && n++ < 5000) step(g); return g; };

/* ---------- pós-jogo ---------- */
export function finalize(st, g) {
  const [h, a] = g.T, [sh, sa] = g.sc, hw = sh > sa; h.pf += sh; h.pa += sa; a.pf += sa; a.pa += sh;
  if (st.phase === 'reg') { if (hw) { h.w++; a.l++; } else { a.w++; h.l++; } h.res.push(hw ? 'V' : 'D'); a.res.push(hw ? 'D' : 'V'); }
  let top = null;
  for (let s = 0; s < 2; s++) {
    const t = g.T[s], won = s === 0 ? hw : !hw, exp = t.players.slice().sort((x, y) => y.ovr - x.ovr).map(p => p.id);
    for (const p of t.players) {
      const b = g.box[p.id], mins = b.sec / 60;
      if (mins > 0) { p.s.gp++; p.s.min += mins; p.s.pts += b.pts; p.s.reb += b.reb; p.s.ast += b.ast; }
      p.cond = clamp(p.cond - Math.max(0, mins - 12) * .9, 35, 100);
      if (!p.inj && mins > 0 && rnd() < mins / 48 * .012 * (p.cond < 70 ? 1.8 : 1)) { p.inj = ri(1, 6); if (t.human) news(st, 'DM', `${p.name} se machuca e desfalca o time por ${p.inj} jogo${p.inj > 1 ? 's' : ''}.`, t.abbr); }
      if (t.human) { const rk = exp.indexOf(p.id), e = rk < 5 ? 30 : rk < 8 ? 20 : rk < 10 ? 10 : 4; p.mood = clamp(p.mood + (mins - e) * .25 + (won ? 1.5 : -1) + (65 - p.mood) * .03, 0, 100);
        if (p.mood < 28 && !p.warn) { p.warn = 1; news(st, 'Elenco', `${p.name} está insatisfeito com os minutos e cobra mais espaço.`, t.abbr); } if (p.mood > 40) p.warn = 0; }
      if (!top || b.pts > top.pts) top = { p, pts: b.pts, t };
    }
  }
  return { h: h.abbr, a: a.abbr, sh, sa, hw, top };
}
export function boxOf(g) { return g.T.map(t => t.players.map(p => ({ id: p.id, n: p.sn, pos: p.pos, ...g.box[p.id] })).filter(x => x.sec > 0).sort((x, y) => y.sec - x.sec).map(x => ({ ...x, sec: Math.round(x.sec) }))); }

/* ---------- temporada ---------- */
export function confTable(st, c) { return Object.values(st.teams).filter(t => t.conf === c).sort((a, b) => (b.w / (b.w + b.l || 1)) - (a.w / (a.w + a.l || 1)) || (b.pf - b.pa) - (a.pf - a.pa)); }
export const confPos = (st, t) => confTable(st, t.conf).indexOf(t) + 1;
export const activeSeries = st => st.po ? st.po.R[st.po.rd].filter(s => s.wa < s.need && s.wb < s.need) : [];
export function dayGames(st) {
  if (st.phase === 'reg') return st.sched[st.day].map(([h, a]) => ({ h, a, lab: `Rodada ${st.day + 1} de ${st.sched.length}` }));
  if (st.phase === 'po') return activeSeries(st).map(s => { const n = s.wa + s.wb + 1, h = n % 2 ? s.a : s.b; return { h, a: h === s.a ? s.b : s.a, s, lab: `${s.label} · Jogo ${n}` }; });
  return [];
}
export function nextMatch(st, abbr) { const m = dayGames(st).find(x => x.h === abbr || x.a === abbr); return m ? { h: m.h, a: m.a, lab: m.lab, at: st.next } : null; }
function recover(st) { for (const t of Object.values(st.teams)) { for (const p of t.players) { p.cond = Math.min(100, p.cond + 11); if (p.inj) p.inj--; } if (!t.human) { autoRot(t); if (rnd() < .08) aiTactics(t); } } }
// Joga um dia (uma rodada ou um jogo de cada série). Retorna os jogos com o objeto da partida.
export function playDay(st) {
  const games = dayGames(st), out = []; let best = null;
  for (const m of games) {
    const g = runAll(startGame(st.teams[m.h], st.teams[m.a])), r = finalize(st, g); r.g = g; r.lab = m.lab;
    if (m.s) { (r.hw ? r.h : r.a) === m.s.a ? m.s.wa++ : m.s.wb++; }
    out.push(r); if (!best || r.top.pts > best.pts) best = r.top;
  }
  const fired = [];
  for (const r of out) for (const ab of [r.h, r.a]) { const t = st.teams[ab]; if (t.human) userAfter(st, t, r); }
  if (best && best.pts >= 40) news(st, 'Liga', `Noite de gala: ${best.p.name} (${best.t.abbr}) anota ${best.pts} pontos.`);
  if (st.phase === 'reg') { st.day++; if (st.day >= st.sched.length) endReg(st); } else if (st.phase === 'po') advPO(st);
  recover(st);
  for (const t of Object.values(st.teams)) if (t.human && t.mgr.board < 10) { fired.push(t.human); releaseTeam(st, t.abbr, `${t.city} ${t.name} demite o técnico. A diretoria perdeu a paciência.`); }
  return { games: out, fired };
}
function userAfter(st, t, r) {
  const me = r.h === t.abbr ? 0 : 1, won = me === 0 ? r.hw : !r.hw, ms = me ? r.sa : r.sh, os = me ? r.sh : r.sa, opp = st.teams[me ? r.h : r.a], g = r.g, M = t.mgr;
  const myTop = t.players.reduce((b, p) => !b || g.box[p.id].pts > g.box[b.id].pts ? p : b, null);
  M.board = clamp(M.board + (won ? 1.4 : -1.4) + (st.phase === 'reg' && confPos(st, t) > M.obj + 2 ? -.5 : 0), 0, 100);
  M.fans = clamp(M.fans + (won ? 1.8 : -1.8) + (Math.abs(ms - os) >= 20 ? (won ? 1 : -1.5) : 0), 0, 100);
  news(st, 'Resultado', `${t.name} ${won ? 'vence' : 'perde para'} ${opp.city === 'LA' ? 'os Clippers' : 'o ' + opp.name} por ${Math.max(ms, os)} a ${Math.min(ms, os)}. ${myTop.name} faz ${g.box[myTop.id].pts} pontos.`, t.abbr);
  st.press[t.abbr] = pressQ({ won, ms, os, opp, star: { name: myTop.name, id: myTop.id, pts: g.box[myTop.id].pts } }, st.day);
}
function endReg(st) {
  st.phase = 'po'; const L4 = confTable(st, 'L').slice(0, 4), O4 = confTable(st, 'O').slice(0, 4), mk = (a, b, label, need) => ({ a: a.abbr, b: b.abbr, wa: 0, wb: 0, need, label });
  st.po = { rd: 0, R: [[mk(L4[0], L4[3], 'Semifinal do Leste', 2), mk(L4[1], L4[2], 'Semifinal do Leste', 2), mk(O4[0], O4[3], 'Semifinal do Oeste', 2), mk(O4[1], O4[2], 'Semifinal do Oeste', 2)]] };
  for (const t of Object.values(st.teams)) if (t.human) { const pos = confPos(st, t), ok = pos <= t.mgr.obj; t.mgr.board = clamp(t.mgr.board + (ok ? 15 : -15), 0, 100); t.mgr.fans = clamp(t.mgr.fans + (pos <= 4 ? 8 : -6), 0, 100);
    news(st, 'Diretoria', ok ? `Meta cumprida: ${t.name} termina em ${pos}º no ${CONF[t.conf]}.` : `Meta não cumprida: ${pos}º lugar no ${CONF[t.conf]}. A diretoria cobra explicações.`, t.abbr); }
  news(st, 'Liga', 'Fim da temporada regular. Playoffs: séries melhor de 3; a final é melhor de 5.');
}
function advPO(st) {
  const R = st.po.R[st.po.rd]; if (R.some(s => s.wa < s.need && s.wb < s.need)) return; const W = R.map(s => s.wa >= s.need ? s.a : s.b);
  for (const s of R) { const w = s.wa >= s.need ? s.a : s.b; news(st, 'Playoffs', `${st.teams[w].name} vence a ${s.label} por ${Math.max(s.wa, s.wb)}-${Math.min(s.wa, s.wb)}.`); }
  if (st.po.rd === 0) { st.po.R.push([{ a: W[0], b: W[1], wa: 0, wb: 0, need: 2, label: 'Final do Leste' }, { a: W[2], b: W[3], wa: 0, wb: 0, need: 2, label: 'Final do Oeste' }]); st.po.rd = 1; }
  else if (st.po.rd === 1) { st.po.R.push([{ a: W[0], b: W[1], wa: 0, wb: 0, need: 3, label: 'Finais da NBA' }]); st.po.rd = 2; }
  else { st.champ = W[0]; st.phase = 'off'; const c = st.teams[W[0]]; if (c.human) { c.mgr.board = clamp(c.mgr.board + 25, 0, 100); c.mgr.fans = 100; } news(st, 'Liga', `${c.city} ${c.name} é campeão da temporada ${label(st)}!`); }
}
export function newSeason(st, nowMs, seedFa) {
  st.year++;
  for (const t of Object.values(st.teams)) { t.w = t.l = t.pf = t.pa = 0; t.res = [];
    for (const p of t.players) { const d = p.age < 23 ? ri(0, 5) : p.age < 27 ? ri(-1, 3) : p.age < 31 ? ri(-2, 1) : ri(-5, 0); for (const k of AT) p[k] = clamp(p[k] + d + ri(-1, 1), 30, 99); p.age++; p.ovr = ovr(p); p.sal = sal(p); p.s = zs(); p.cond = 100; p.inj = 0; }
    if (!t.human) { autoRot(t); aiTactics(t); } }
  for (const p of st.fa) { p.age++; p.s = zs(); }
  st.trades = []; st.press = {}; startSeason(st, nowMs);
}

/* ---------- coletiva ---------- */
function pressQ(r, day) {
  const rep = pick(['Renata Quadra · TV Garrafão', 'Beto Rebote · Rádio Tabela', 'Carla Cesta · Blog do Toco', 'Juca Bandeja · Jornal da Quadra']), d = r.ms - r.os, st = r.star, X = (tag, txt, fx, c) => ({ tag, txt, fx, c }); let q, A;
  if (st.pts >= 35) { q = `${st.name} fez ${st.pts} pontos. Ele já é o melhor da liga?`; A = [X('Exalta o craque', 'Pra mim é o melhor, sem discussão. Ninguém para esse cara.', { t: 2, e: 1, star: 10 }, 'or'), X('Valoriza o coletivo', 'Ele é especial, mas basquete se ganha com cinco em quadra.', { e: 3 }, 'win'), X('Cobra mais', 'Pode render ainda mais. Quero isso toda noite.', { b: 2, e: -2, star: -6 }, 'los')]; }
  else if (r.won && d >= 15) { q = `Atropelo contra o ${r.opp.name}. Dá pra falar em título?`; A = [X('Confiança total', 'Esse time pode ganhar de qualquer um. Vamos atrás do anel.', { t: 4, b: -1 }, 'or'), X('Pés no chão', 'Foi uma noite boa. Amanhã tem outro jogo.', { b: 2 }, 'bl'), X('Elogia o elenco', 'Mérito de quem joga. Eles se doaram demais.', { e: 3 }, 'win')]; }
  else if (r.won) { q = `Vitória no sufoco contra o ${r.opp.name}. O que decidiu?`; A = [X('Elogia a defesa', 'Nossa defesa nos últimos minutos ganhou o jogo.', { e: 2, b: 1 }, 'win'), X('Crédito à prancheta', 'A gente ajustou no intervalo e funcionou.', { b: 2, e: -1 }, 'bl'), X('Provoca o rival', 'Na nossa casa quem manda somos nós.', { t: 3, b: -1 }, 'or')]; }
  else if (d <= -15) { q = `Derrota feia por ${-d} pontos. Como encarar a torcida?`; A = [X('Autocrítica', 'A responsabilidade é minha. A estratégia foi errada.', { e: 3, b: -1 }, 'bl'), X('Cobra os jogadores', 'Tem gente que precisa entender o peso dessa camisa.', { e: -4, b: 2, t: 2 }, 'los'), X('Culpa a arbitragem', 'Teve muita coisa estranha no apito hoje.', { t: 3, b: -3 }, 'or'), X('Respeita o rival', 'Hoje eles foram melhores. Simples assim.', { b: 1 }, 'win')]; }
  else { q = `Perderam no detalhe para o ${r.opp.name}. Faltou o quê?`; A = [X('Protege o elenco', 'Os caras deram tudo. O placar não mostra o esforço.', { e: 3 }, 'win'), X('Irritado', 'Não aceito errar lance livre em jogo apertado.', { e: -2, t: 2 }, 'los'), X('Cauteloso', 'Tem muita coisa pra entender antes de tirar conclusões.', { b: 1 }, 'bl')]; }
  return { day, rep, q, res: `${r.won ? 'Vitória' : 'Derrota'} ${r.ms} a ${r.os}`, opts: A, star: st.id };
}
export function answerPress(st, abbr, i) {
  const P = st.press[abbr], t = st.teams[abbr]; if (!P || !P.opts[i]) uerr('Não há coletiva pendente.');
  const a = P.opts[i], f = a.fx, M = t.mgr; M.board = clamp(M.board + (f.b || 0), 0, 100); M.fans = clamp(M.fans + (f.t || 0), 0, 100);
  for (const p of t.players) p.mood = clamp(p.mood + (f.e || 0) + (f.star && p.id === P.star ? f.star : 0), 0, 100);
  news(st, 'Coletiva', `Técnico do ${t.name}: "${a.txt}"`, abbr); delete st.press[abbr];
  return ['Diretoria', 'Torcida', 'Elenco'].map((n, k) => { const v = [f.b, f.t, f.e][k]; return v ? `${n} ${v > 0 ? '+' : ''}${v}` : ''; }).filter(Boolean).join(' · ') || 'Resposta registrada';
}

/* ---------- mercado ---------- */
const val = p => p.ovr + (26 - p.age) * .5 - (p.inj ? 3 : 0);
export const tradeOpen = st => st.phase === 'reg' && st.day < Math.floor(st.sched.length * DEADLINE);
export function evalTrade(st, from, to, give, get) {
  const A = st.teams[from], B = st.teams[to], b = A.players.find(p => p.id === give), a = B && B.players.find(p => p.id === get);
  if (!tradeOpen(st)) return { ok: false, msg: 'O prazo de trocas está fechado.' };
  if (!a || !b) return { ok: false, msg: 'Um dos jogadores não está mais no time.' };
  const after = pay(A) - b.sal + a.sal; if (after > CAP && a.sal > b.sal * 1.25 + 2) return { ok: false, msg: `Salários não batem: acima do teto, o que chega (US$ ${a.sal.toFixed(1)} mi) não pode passar de 125% do que sai + 2 mi.` };
  const after2 = pay(B) - a.sal + b.sal; if (after2 > CAP && b.sal > a.sal * 1.25 + 2) return { ok: false, msg: `O ${B.name} estoura o teto com essa troca.` };
  if (B.human) return { ok: true, human: true, msg: `Proposta será enviada ao técnico do ${B.name}.` };
  const d = val(b) - val(a); return d >= .5 ? { ok: true, msg: `O ${B.name} topa: ${b.name} por ${a.name}.` } : { ok: false, msg: `Recusam: querem mais valor (faltam ~${Math.ceil(.5 - d)} pontos de avaliação; idade conta).` };
}
export function doTrade(st, from, to, give, get) {
  const A = st.teams[from], B = st.teams[to], b = A.players.find(p => p.id === give), a = B.players.find(p => p.id === get);
  A.players = A.players.filter(p => p !== b); B.players = B.players.filter(p => p !== a); A.players.push(a); B.players.push(b); a.mood = 68; b.mood = 68;
  fixRot(A); fixRot(B); if (!A.human) autoRot(A); if (!B.human) autoRot(B);
  st.trades = st.trades.filter(x => x.status !== 'pendente' || ![give, get].includes(x.give) && ![give, get].includes(x.get));
  news(st, 'Mercado', `Troca fechada: ${A.name} recebe ${a.name} e envia ${b.name} para o ${B.name}.`);
}
export function sign(st, abbr, pid) {
  const t = st.teams[abbr], p = st.fa.find(x => x.id === pid); if (!p) uerr('Jogador não está mais livre.');
  if (t.players.length >= 15) uerr('Elenco cheio (15).'); if (pay(t) + p.sal > CAP && p.sal > 1.5) uerr('Acima do teto: só contrato mínimo (até US$ 1,5 mi).');
  st.fa = st.fa.filter(x => x !== p); p.mood = 70; t.players.push(p); fixRot(t); news(st, 'Mercado', `${t.name} contrata ${p.name} (${p.pos}, ${p.ovr}).`, abbr);
}
export function release(st, abbr, pid) {
  const t = st.teams[abbr], p = t.players.find(x => x.id === pid); if (!p) uerr('Jogador não está no elenco.'); if (t.players.length <= 10) uerr('Mínimo de 10 jogadores.');
  t.players = t.players.filter(x => x !== p); st.fa.push(p); fixRot(t); news(st, 'Mercado', `${t.name} dispensa ${p.name}.`, abbr);
}
