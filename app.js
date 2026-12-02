// Prancheta — site (login, ligas e telas do jogo)
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import * as E from './engine.js';

const CFG = window.PRANCHETA || {};
const FN = CFG.FUNCTION_URL || `${CFG.SUPABASE_URL}/functions/v1/api`;
const sb = createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const A = { session: null, me: null, leagues: [], cur: null, tab: 'clube', sub: { merc: 'fa', liga: 'tab' }, draft: null, trade: { to: null, give: null, get: null }, busy: false, authMode: 'in' };
let poll = null, L = null;

/* ---------- servidor ---------- */
async function api(body) {
  let tok = A.session?.access_token; if (!tok) { const { data } = await sb.auth.getSession(); tok = data?.session?.access_token; }
  const r = await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok, apikey: CFG.SUPABASE_ANON_KEY }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({ error: 'Sem resposta do servidor.' }));
  if (r.status === 401) { await sb.auth.signOut(); }
  if (!r.ok || j.error) throw new Error(j.error || 'Erro desconhecido.');
  return j;
}
async function act(body, okMsg) {
  if (A.busy) return; A.busy = true; document.body.classList.add('wait');
  try { const r = await api({ league: A.cur?.league.id, ...body }); if (A.cur) await loadLeague(A.cur.league.id, true); if (okMsg || r.msg) toast(r.msg || okMsg); return r; }
  catch (e) { toast(e.message); }
  finally { A.busy = false; document.body.classList.remove('wait'); }
}
async function loadMe() { const r = await api({ action: 'me' }); A.me = r.profile; A.leagues = r.leagues; }
async function loadLeague(id, keep) {
  const r = await api({ action: 'league', league: id }); const changed = !A.cur || A.cur.league.id !== id;
  A.cur = r; if (changed) { A.tab = 'clube'; A.draft = null; A.trade = { to: null, give: null, get: null }; }
  try { localStorage.setItem('prancheta-liga', id); } catch {}
  if (!keep || !document.querySelector('.ov')) render();
}

/* ---------- utilidades ---------- */
const S = () => A.cur.state, MY = () => Object.values(S().teams).find(t => t.human === A.cur.me) || null;
const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const fg = t => { const a = lum(t.c1), b = lum(t.c2), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); return r >= 4.5 ? t.c2 : '#ffffff'; };
const bd = (t, c = '') => `<span class="bd ${c}" style="--c1:${t.c1};--c2:${fg(t)}">${t.abbr}</span>`;
const ring = (n, v) => { v = Math.round(v); const c = 163.4; return `<div><svg viewBox="0 0 64 64" role="img" aria-label="${n} ${v} de 100"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--pn2)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="${v < 30 ? 'var(--los)' : 'var(--ink)'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(c * v / 100).toFixed(1)} ${c}" transform="rotate(-90 32 32)"/><text x="32" y="40" text-anchor="middle" font-family="Archivo,sans-serif" font-stretch="75%" font-size="22" font-weight="900" fill="var(--ink)">${v}</text></svg>${n}</div>`; };
const SING = ['Magic', 'Jazz', 'Heat', 'Thunder'], art = t => SING.includes(t.name) ? 'o' : 'os', plural = (t, a, b) => SING.includes(t.name) ? a : b;
const hhmm = ms => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const meter = (n, v) => `<div class="mt">${n} <b style="color:var(--ink)">${Math.round(v)}</b><i><i style="width:${v}%;background:${v < 30 ? 'var(--los)' : v < 55 ? 'var(--or)' : 'var(--win)'}"></i></i></div>`;
const moodC = m => m < 30 ? 'var(--los)' : m < 55 ? 'var(--or)' : 'var(--win)';
const pById = id => E.pById(S(), id);
const when = ms => { if (!ms) return ''; const d = new Date(ms), now = new Date(), t = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); const dd = Math.round((new Date(d.toDateString()) - new Date(now.toDateString())) / 864e5); return (dd === 0 ? 'Hoje' : dd === 1 ? 'Amanhã' : d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })) + ' às ' + t; };
const left = ms => { const s = Math.max(0, Math.round((ms - Date.now()) / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return s <= 0 ? 'a qualquer momento' : h ? `em ${h}h ${String(m).padStart(2, '0')}min` : `em ${m} min`; };
const name = uid => esc(A.cur.names[uid] || 'Técnico');
const IC = { clube: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', elenco: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.6 3.2-5.5 6.5-5.5s6 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.2 1.6 4.5 4.5"/>', tatica: '<rect x="5" y="3.5" width="14" height="18" rx="2"/><path d="M9 3.5h6v3H9zM9 12l2 2 4-4"/>', merc: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>', liga: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>' };
function toast(m) { if (!m) return; const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), 3000); }
function openModal(h, c = '') { $('#modal').innerHTML = `<div class="ov"><div class="md ${c}" role="dialog" aria-modal="true">${h}</div></div>`; }
function closeModal() { $('#modal').innerHTML = ''; if (L) { clearInterval(L.tm); L = null; } }
const on = (s, f) => $$(s).forEach(b => b.onclick = e => f(b, e));

/* ---------- telas ---------- */
function render() {
  const R = $('#root');
  if (!CFG.SUPABASE_URL || CFG.SUPABASE_URL.includes('SEU-PROJETO')) { R.innerHTML = `<div class="app hero"><h1>Prancheta</h1><div class="card"><b>Falta configurar.</b><p class="mu">Abra o arquivo <code>config.js</code> e cole a URL e a chave do seu projeto Supabase.</p></div></div>`; return; }
  if (!A.session) { R.innerHTML = authHTML(); bindAuth(); return; }
  if (!A.cur) { R.innerHTML = homeHTML(); bindHome(); return; }
  R.innerHTML = leagueHTML(); bindLeague();
}
function authHTML() {
  const up = A.authMode === 'up';
  return `<div class="app"><div class="hero"><h1>Prancheta</h1><p style="font-size:18px;max-width:34em">Seja técnico de um time da NBA numa liga online com os seus amigos. Elencos oficiais da temporada 2026-27, rodadas em horários marcados.</p></div>
  <form class="card" id="auth" novalidate><h2>${up ? 'Criar conta' : 'Entrar'}</h2>
  ${up ? `<label for="nm">Seu nome de técnico</label><input class="inp" id="nm" autocomplete="nickname" maxlength="32" required>` : ''}
  <label for="em">E-mail</label><input class="inp" id="em" type="email" autocomplete="email" required>
  <label for="pw">Senha</label><input class="inp" id="pw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" minlength="6" required>
  <p class="err" id="aerr" role="alert"></p>
  <div class="row wrap"><button class="btn pri" type="submit">${up ? 'Criar conta' : 'Entrar'}</button><button class="btn" type="button" id="swap">${up ? 'Já tenho conta' : 'Criar conta nova'}</button></div></form></div>`;
}
function bindAuth() {
  $('#swap').onclick = () => { A.authMode = A.authMode === 'up' ? 'in' : 'up'; render(); };
  $('#auth').onsubmit = async e => {
    e.preventDefault(); const em = $('#em').value.trim(), pw = $('#pw').value, er = $('#aerr'); er.textContent = '';
    if (!em.includes('@')) return er.textContent = 'Digite um e-mail válido.'; if (pw.length < 6) return er.textContent = 'A senha precisa ter pelo menos 6 caracteres.';
    try {
      if (A.authMode === 'up') { const nm = $('#nm').value.trim(); if (nm.length < 2) return er.textContent = 'Escolha um nome de técnico.';
        const { data, error } = await sb.auth.signUp({ email: em, password: pw, options: { data: { name: nm } } }); if (error) throw error;
        if (!data.session) { er.textContent = ''; $('#auth').innerHTML = `<h2>Confirme seu e-mail</h2><p>Mandamos um link para <b>${esc(em)}</b>. Clique nele e depois volte aqui para entrar.</p>`; return; } }
      else { const { error } = await sb.auth.signInWithPassword({ email: em, password: pw }); if (error) throw error; }
    } catch (x) { er.textContent = /Invalid login/i.test(x.message) ? 'E-mail ou senha incorretos.' : /registered/i.test(x.message) ? 'Esse e-mail já tem conta. Use "Já tenho conta".' : x.message; }
  };
}
function homeHTML() {
  const st = { lobby: 'Esperando começar', reg: 'Temporada regular', po: 'Playoffs', off: 'Fim de temporada' };
  return `<div class="app"><header class="top"><div class="row"><div class="sp"><b>Olá, ${esc(A.me?.name)}</b><small>Suas ligas</small></div><button class="btn sm2" id="out">Sair</button></div></header>
  ${A.leagues.length ? A.leagues.map(l => `<button class="lgi" data-lg="${l.id}"><div class="sp"><b style="font-size:18px">${esc(l.name)}</b><div class="mu sm">${st[l.status] || ''}${l.next_at ? ' · próxima rodada ' + when(Date.parse(l.next_at)) : ''}</div></div><span class="mu">›</span></button>`).join('') : `<section class="card"><h2>Bem-vindo à Prancheta</h2><p class="mu">Crie uma liga e mande o código pros amigos, ou entre numa liga com o código que recebeu.</p></section>`}
  <section class="card"><h3>Entrar numa liga</h3><form id="joinf" class="row"><input class="inp sp" id="code" placeholder="Código (6 letras)" maxlength="6" autocapitalize="characters" aria-label="Código da liga" style="margin:0;text-transform:uppercase"><button class="btn pri">Entrar</button></form></section>
  <section class="card"><h3>Criar liga</h3><form id="newf">
  <label for="ln">Nome da liga</label><input class="inp" id="ln" maxlength="40" placeholder="Liga dos Amigos">
  <label>Jogos por dia</label><div class="seg" id="gpd">${[2, 3, 4, 6, 8, 10, 12].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === 8}">${n === 8 ? '⚡ ' : ''}${n}</button>`).join('')}</div>
  <div class="row"><div class="sp"><label for="h1">Primeiro jogo</label><select class="inp" id="h1">${[...Array(24)].map((_, h) => `<option value="${h}" ${h === 8 ? 'selected' : ''}>${h}h</option>`).join('')}</select></div>
  <div class="sp"><label for="h2">Último jogo</label><select class="inp" id="h2">${[...Array(24)].flatMap((_, h) => [h, h + .5]).filter(h => h > 0).map(h => `<option value="${h}" ${h === 23.5 ? 'selected' : ''}>${Math.floor(h)}h${h % 1 ? '30' : ''}</option>`).join('')}</select></div></div>
  <label>Temporada</label><div class="seg" id="rds"><button type="button" data-n="29" aria-pressed="true">Curta · 29 rodadas</button><button type="button" data-n="58" aria-pressed="false">Turno e returno · 58</button></div>
  <p class="mu sm" id="prev"></p><button class="btn pri">Criar liga</button></form></section></div>`;
}
function bindHome() {
  $('#out').onclick = () => sb.auth.signOut();
  on('[data-lg]', b => loadLeague(b.dataset.lg).catch(e => toast(e.message)));
  const pv = () => { const n = +$('#gpd [aria-pressed=true]').dataset.n, r = +$('#rds [aria-pressed=true]').dataset.n, ts = E.slotTimes({ gpd: n, h1: +$('#h1').value, h2: +$('#h2').value }); $('#prev').textContent = `${n} jogos por dia (${ts.map(m => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`).join(', ')}). A temporada regular dura cerca de ${Math.ceil(r / n)} dia${Math.ceil(r / n) > 1 ? 's' : ''}, mais os playoffs.`; };
  on('#gpd button,#rds button', b => { b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); pv(); }); $('#h1').onchange = $('#h2').onchange = pv; pv();
  $('#joinf').onsubmit = async e => { e.preventDefault(); try { const r = await api({ action: 'join', code: $('#code').value }); await loadMe(); await loadLeague(r.id); } catch (x) { toast(x.message); } };
  $('#newf').onsubmit = async e => { e.preventDefault(); if (+$('#h2').value <= +$('#h1').value) return toast('O último jogo precisa ser depois do primeiro.');
    try { const r = await api({ action: 'create_league', name: $('#ln').value, gpd: +$('#gpd [aria-pressed=true]').dataset.n, h1: +$('#h1').value, h2: +$('#h2').value, rounds: +$('#rds [aria-pressed=true]').dataset.n }); await loadMe(); await loadLeague(r.id); toast('Liga criada! Escolha o seu time.'); } catch (x) { toast(x.message); } };
}
function leagueHTML() {
  const st = S(), t = MY(), lg = A.cur.league;
  const head = t ? `<div class="row">${bd(t)}<div class="sp"><b class="tn">${t.name}</b><small>${esc(lg.name)} · ${t.w}–${t.l} · ${E.confPos(st, t)}º no ${E.CONF[t.conf]}</small></div><button class="btn sm2" id="back">Ligas</button></div>`
    : `<div class="row"><div class="sp"><b class="tn">${esc(lg.name)}</b><small>${E.label(st)} · você ainda não tem time</small></div><button class="btn sm2" id="back">Ligas</button></div>`;
  if (!t) return `<div class="app"><header class="top">${head}</header>${st.phase === 'lobby' ? lobbyHTML() : ''}${pickHTML()}</div>`;
  const pend = st.trades.some(x => x.to === t.abbr && x.status === 'pendente');
  const tabs = [['clube', 'Clube', !!st.press[t.abbr]], ['elenco', 'Elenco'], ['tatica', 'Tática'], ['merc', 'Mercado', pend], ['liga', 'Liga']];
  return `<div class="app" style="--tc:${t.c1};--tc2:${t.c2}"><header class="top">${head}</header><main>${({ clube: clubeHTML, elenco: elencoHTML, tatica: taticaHTML, merc: mercHTML, liga: ligaHTML })[A.tab]()}</main></div>
  <nav class="nav"><div>${tabs.map(([k, n, d]) => `<button data-tab="${k}" aria-current="${A.tab === k}">${n}${d ? '<i class="dotn"></i>' : ''}</button>`).join('')}</div></nav>`;
}
function lobbyHTML() {
  const own = A.cur.league.owner === A.cur.me, st = S(), hum = Object.values(st.teams).filter(t => t.human);
  return `<section class="card"><p class="tag" style="margin:0">Convide os amigos</p><div class="row wrap"><span class="code">${esc(A.cur.league.code)}</span><button class="btn sm2" id="copy">Copiar convite</button></div>
  <p class="mu sm" style="margin:4px 0 0">Eles criam conta no site, tocam em "Entrar numa liga" e digitam esse código.</p>
  <p style="margin:12px 0 0"><b>${hum.length}</b> técnico${hum.length === 1 ? '' : 's'} com time: ${hum.map(t => `${t.abbr} (${name(t.human)})`).join(', ') || 'nenhum ainda'}. Os outros times ficam com o computador.</p>
  <p class="mu sm">Rodadas: ${st.cfg.gpd} por dia, das ${E.slotTimes(st.cfg).map(m => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`).filter((_, i, a) => i === 0 || i === a.length - 1).join(' às ')} (horário de Brasília).</p>
  ${own ? `<button class="btn pri" id="start">Começar temporada</button><p class="mu sm" style="margin:6px 0 0">Dá pra entrar na liga e assumir times livres depois que começar.</p>` : '<p class="mu">Esperando o criador da liga começar a temporada.</p>'}</section>`;
}
function pickHTML() {
  const st = S(), g = c => Object.values(st.teams).filter(t => t.conf === c).map(t => `<button data-pick="${t.abbr}" ${t.human ? 'disabled' : ''}>${bd(t)}<span><b>${t.name}</b><small>${t.human ? 'Técnico: ' + name(t.human) : `livre · força ${E.str(t)}`}</small></span></button>`).join('');
  return `<section class="card"><h2>Escolha seu time</h2><p class="mu sm">Elencos oficiais 2026-27. A força é a média dos 8 melhores jogadores.</p>${st.phase === 'off' ? '<p>A temporada acabou. Escolha um time quando a próxima começar.</p>' : `<h3 style="margin-top:10px">Conferência Leste</h3><div class="pick">${g('L')}</div><h3 style="margin-top:18px">Conferência Oeste</h3><div class="pick">${g('O')}</div>`}</section>`;
}
function clubeHTML() {
  const st = S(), t = MY(), m = E.nextMatch(st, t.abbr), own = A.cur.league.owner === A.cur.me; let top = '';
  if (st.phase === 'lobby') top = lobbyHTML();
  else if (m) { const h = st.teams[m.h], a = st.teams[m.a], home = h === t, opp = home ? a : h;
    top = `<section class="nx"><div class="hz"><span>${m.lab}</span><span>${home ? 'Em casa' : 'Fora'}</span></div><h2>${t.name} ${home ? plural(t, 'recebe', 'recebem') : plural(t, 'visita', 'visitam')} ${art(opp)} ${opp.name}</h2>
    <div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:14px"><div><div class="tm">${hhmm(st.next)}</div><div style="font-size:13px;font-weight:600;opacity:.85;margin-top:6px">${when(st.next).split(' às ')[0].toLowerCase()} · começa ${left(st.next)}</div></div><div class="row" style="gap:6px">${bd(h, 'lg')}${bd(a, 'lg')}</div></div>
    <div class="ln"><span>${h.name} ${h.w}–${h.l} · força ${E.str(h)}</span><span>${a.name} ${a.w}–${a.l} · força ${E.str(a)}</span></div>
    <div class="row wrap" style="margin-top:16px"><button class="btn w sp" data-tab-go="tatica">Ajustar tática</button><button class="btn sp" data-tab-go="elenco">Rotação</button>${own ? '<button class="btn sp" id="force">Adiantar rodada</button>' : ''}</div></section>`; }
  else if (st.phase === 'po') top = `<section class="card"><h2>Fora dos playoffs</h2><p class="mu">Acompanhe a pós-temporada em Liga › Playoffs. Próximos jogos ${when(st.next)}.</p>${own ? '<button class="btn" id="force">Adiantar rodada</button>' : ''}</section>`;
  else if (st.phase === 'off') { const c = st.teams[st.champ]; top = `<section class="card"><p class="tag">Fim da temporada ${E.label(st)}</p><div class="row" style="margin:8px 0">${bd(c, 'lg')}<div><h2>${c.city} ${c.name}</h2><p class="mu" style="margin:0">${c === t ? 'Campeão! O título é seu.' : 'Campeão da NBA'}</p></div></div>${own ? '<button class="btn pri" id="ns">Começar a próxima temporada</button>' : '<p class="mu">O criador da liga inicia a próxima temporada.</p>'}</section>`; }
  const P = st.press[t.abbr];
  const press = P ? `<section class="card"><p class="tag" style="margin:0">Coletiva · ${esc(P.res)}</p><p class="quote">“${esc(P.q)}”</p><p class="mu sm" style="margin:0 0 6px">${esc(P.rep.replace(' · ', ', '))}</p>${P.opts.map((o, i) => `<button class="ans" data-ans="${i}"><small>${esc(o.tag)}</small>${esc(o.txt)}</button>`).join('')}</section>` : '';
  const rings = st.phase !== 'lobby' ? `<section class="card rings">${ring('Diretoria', t.mgr.board)}${ring('Torcida', t.mgr.fans)}${ring('Elenco', E.avg(t.players, p => p.mood))}</section>` : '';
  const lg = st.lastGame?.[t.abbr], pos = E.confPos(st, t), ok = pos <= t.mgr.obj, inj = t.players.filter(p => p.inj);
  const nw = st.news.filter(n => !n.team || n.team === t.abbr).slice(0, 14);
  return top + rings + press + (lg ? `<section class="card"><div class="row wrap"><div class="sp"><p class="tag" style="margin:0">Último jogo</p>${lastLine(lg, t)}</div><button class="btn pri sm2" data-replay="${lg}">Assistir</button><button class="btn sm2" data-box="${lg}">Súmula</button></div></section>` : '')
  + (st.phase !== 'lobby' ? `<section class="card"><div class="row"><div class="sp"><p class="tag" style="margin:0">Meta da diretoria</p><b class="dsp" style="font-size:30px;display:block">Top ${t.mgr.obj} do ${E.CONF[t.conf]}</b></div><span class="chip ${ok ? 'w' : 'l'}">hoje ${pos}º</span></div><div class="bar" style="margin-top:10px"><i style="width:${(16 - pos) / 15 * 100}%;background:${ok ? 'var(--win)' : 'var(--los)'}"></i></div><p class="mu sm" style="margin:8px 0 0">Diretoria abaixo de 10 = demissão. Cumprir a meta vale +15; falhar custa −15.</p>
  <div class="chips" style="margin-top:12px">${t.res.slice(-10).map(x => `<span class="chip ${x === 'V' ? 'w' : 'l'}">${x}</span>`).join('')}</div>${inj.length ? `<p style="margin:10px 0 0"><span class="tag">DM</span> ${inj.map(p => `${esc(p.name)} (${p.inj})`).join(', ')}</p>` : ''}</section>` : '')
  + `<section class="card news"><h3>Notícias</h3><ul>${nw.map(n => `<li><span class="tag">${esc(n.tag)}</span><span class="h">${esc(n.txt)}</span></li>`).join('') || '<li class="mu">Nada por enquanto.</li>'}</ul></section>
  <p class="sample">Elencos oficiais da NBA 2026-27; as notas dos jogadores são calculadas pelo jogo a partir das estatísticas da temporada. Jornalistas e veículos são fictícios.</p>`;
}
function lastLine(gid, t) { const st = S(); for (const d of st.log || []) for (const g of d.games) if (g.id === gid) { const me = g.h === t.abbr, ms = me ? g.sh : g.sa, os = me ? g.sa : g.sh, o = st.teams[me ? g.a : g.h]; return `<div class="score">${t.abbr} ${ms}<i>${o.abbr} ${os}</i></div><div class="mu sm">${ms > os ? 'Vitória' : 'Derrota'} · ${esc(d.lab)}</div>`; } return '<b>Ver jogo</b>'; }
function elencoHTML() {
  const t = MY(); if (A.draft && (A.draft.order.length !== t.players.length || !t.players.every(p => A.draft.order.includes(p.id)))) A.draft = null; if (!A.draft) A.draft = { order: t.order.slice(), min: { ...t.min } }; const D = A.draft, tot = D.order.reduce((a, id) => a + (D.min[id] || 0), 0); let k = 0;
  const dirty = JSON.stringify(D.order) !== JSON.stringify(t.order) || D.order.some(id => (D.min[id] || 0) !== (t.min[id] || 0));
  return `<section class="card"><div class="row wrap"><div class="sp"><h2>Rotação</h2><p class="mu sm" style="margin:2px 0 0">Os 5 primeiros começam jogando. Os minutos somam 240 (5 em quadra × 48). Vale para os próximos jogos.</p></div><button class="btn sm2" id="auto">Automático</button></div>
  <div class="row wrap" style="margin:10px 0 4px"><b class="sp" style="color:${tot === 240 ? 'var(--win)' : 'var(--los)'}">Minutos: ${tot}/240${tot !== 240 ? ' · o jogo ajusta na proporção' : ''}</b><button class="btn pri sm2" id="saverot" ${dirty ? '' : 'disabled'}>${dirty ? 'Salvar rotação' : 'Salva'}</button></div>
  ${D.order.map((id, i) => { const p = t.players.find(x => x.id === id); if (!p) return ''; const st = !p.inj && k < 5 && (D.min[id] || 0) > 0; if (st) k++;
    return `<div class="pl"><span class="pos ${st ? 'st' : ''}">${p.pos}</span><div><button class="pn" data-pl="${id}">${esc(p.name)}</button><div class="pi"><span class="ovr">${p.ovr}</span> · ${p.age} anos · <span class="dot" style="background:${moodC(p.mood)}"></span>humor · cond. ${Math.round(p.cond)}${p.inj ? ` · <b style="color:var(--los)">DM ${p.inj}</b>` : ''}</div></div><div class="minc">${i ? `<button data-up="${i}" aria-label="Subir ${esc(p.name)}">↑</button>` : ''}<button data-m="${id}" data-d="-2" aria-label="Menos minutos">−</button><b>${D.min[id] || 0}</b><button data-m="${id}" data-d="2" aria-label="Mais minutos">+</button></div></div>`; }).join('')}</section>`;
}
const fitB = v => v === 1 ? '<span class="fit g">bom encaixe</span>' : v === -1 ? '<span class="fit b">encaixe ruim</span>' : '';
function taticaHTML() {
  const t = MY(), m = E.nextMatch(S(), t.abbr), o = m && S().teams[m.h === t.abbr ? m.a : m.h];
  return `<section class="card"><h2>Estilo de jogo</h2><p class="mu sm" style="margin:4px 0 0">O encaixe olha os 8 jogadores com mais minutos na sua rotação. Vale a partir do próximo jogo.</p>${o ? `<p style="margin:10px 0 0"><span class="tag">Próximo adversário</span> ${o.name}: ritmo ${E.PACE[o.tac.pace].n.toLowerCase()}, ${E.ATK[o.tac.atk].n.toLowerCase()}, defesa ${E.DEF[o.tac.def].n.toLowerCase()}.</p>` : ''}</section>
  <section class="card"><h3>Ritmo</h3><div class="seg">${Object.entries(E.PACE).map(([k, v]) => `<button data-tac="pace" data-v="${k}" aria-pressed="${t.tac.pace === k}">${v.n}</button>`).join('')}</div>
  <h3 style="margin-top:18px">Ataque</h3>${Object.entries(E.ATK).map(([k, v]) => `<button class="opt" data-tac="atk" data-v="${k}" aria-pressed="${t.tac.atk === k}"><b>${v.n}</b>${fitB(E.fitOf(t, 'a', k))}<span>${v.d}</span></button>`).join('')}
  <h3 style="margin-top:18px">Defesa</h3>${Object.entries(E.DEF).map(([k, v]) => `<button class="opt" data-tac="def" data-v="${k}" aria-pressed="${t.tac.def === k}"><b>${v.n}</b>${fitB(E.fitOf(t, 'd', k))}<span>${v.d}</span></button>`).join('')}</section>`;
}
function mercHTML() {
  const st = S(), t = MY(), p = E.pay(t); let body;
  if (A.sub.merc === 'fa') body = st.fa.slice().sort((a, b) => b.ovr - a.ovr).map(x => { const can = t.players.length < 15 && (p + x.sal <= E.CAP || x.sal <= 1.5); return `<div class="pl"><span class="pos">${x.pos}</span><div><button class="pn" data-pl="${x.id}">${esc(x.name)}</button><div class="pi"><span class="ovr">${x.ovr}</span> · ${x.age} anos · US$ ${x.sal.toFixed(1)} mi</div></div><button class="btn sm2" data-sign="${x.id}" ${can ? '' : 'disabled'}>Contratar</button></div>`; }).join('') || '<p class="mu">Nenhum agente livre.</p>';
  else {
    const T = A.trade, ot = T.to ? st.teams[T.to] : null, open = E.tradeOpen(st), mine = st.trades.filter(x => x.to === t.abbr || x.from === t.abbr).slice(0, 10);
    const pn = id => esc(pById(id)?.name || '—');
    const offers = mine.length ? `<h3>Propostas</h3>${mine.map(x => `<div class="pl" style="grid-template-columns:minmax(0,1fr) auto"><div><span class="tag">${x.to === t.abbr ? 'Recebida de ' + st.teams[x.from].name : 'Enviada ao ' + st.teams[x.to].name} · ${x.status}</span><div>${x.to === t.abbr ? `Eles dão <b>${pn(x.give)}</b> e pedem <b>${pn(x.get)}</b>` : `Você dá <b>${pn(x.give)}</b> e pede <b>${pn(x.get)}</b>`}</div></div><div class="row">${x.status === 'pendente' ? (x.to === t.abbr ? `<button class="btn pri sm2" data-tr-ok="${x.id}">Aceitar</button><button class="btn sm2" data-tr-no="${x.id}">Recusar</button>` : `<button class="btn sm2" data-tr-cancel="${x.id}">Cancelar</button>`) : ''}</div></div>`).join('')}<div style="height:14px"></div>` : '';
    const row = (x, side) => `<div class="pl"><span class="pos">${x.pos}</span><div><span class="pn">${esc(x.name)}</span><div class="pi"><span class="ovr">${x.ovr}</span> · ${x.age} anos · US$ ${x.sal.toFixed(1)} mi${x.inj ? ' · DM' : ''}</div></div><button class="btn sm2 ${T[side] === x.id ? 'pri' : ''}" data-tr="${side}" data-id="${x.id}">${T[side] === x.id ? 'Escolhido' : 'Escolher'}</button></div>`;
    const ev = ot && T.give && T.get ? E.evalTrade(st, t.abbr, T.to, T.give, T.get) : null;
    body = offers + (!open ? `<p class="mu">O prazo de trocas está fechado (vai até a rodada ${Math.floor(st.sched.length * E.DEADLINE)} da temporada regular).</p>` : `<h3>Nova troca</h3><label for="tt">Time parceiro</label><select class="inp" id="tt"><option value="">Escolha um time</option>${Object.values(st.teams).filter(x => x !== t).map(x => `<option value="${x.abbr}" ${T.to === x.abbr ? 'selected' : ''}>${x.city} ${x.name}${x.human ? ' (técnico: ' + name(x.human) + ')' : ''}</option>`).join('')}</select>
    ${ot ? `<h3 style="margin-top:16px">Você quer</h3>${ot.players.slice().sort((a, b) => b.ovr - a.ovr).map(x => row(x, 'get')).join('')}<h3 style="margin-top:16px">Você oferece</h3>${t.players.slice().sort((a, b) => b.ovr - a.ovr).map(x => row(x, 'give')).join('')}
    <div class="card" style="position:sticky;bottom:78px">${ev ? `<p style="margin:0 0 10px;font-weight:600;color:${ev.ok ? 'var(--win)' : 'var(--los)'}">${esc(ev.msg)}</p><button class="btn pri" id="dotrade" ${ev.ok ? '' : 'disabled'}>${ev.human ? 'Enviar proposta' : 'Fechar troca'}</button>` : '<p class="mu" style="margin:0">Escolha um jogador de cada lado.</p>'}</div>` : ''}`);
  }
  return `<section class="card"><b>Folha salarial</b><div class="mu sm">US$ ${p.toFixed(1)} mi de US$ ${E.CAP} mi · ${t.players.length}/15 jogadores</div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, p / E.CAP * 100)}%;background:${p > E.CAP ? 'var(--los)' : 'var(--bl)'}"></i></div><p class="mu sm" style="margin:6px 0 0">Salários calculados pelo jogo a partir da nota. Acima do teto só dá pra contratar por contrato mínimo (até US$ 1,5 mi).</p>
  <div class="seg"><button data-sub="fa" aria-pressed="${A.sub.merc === 'fa'}">Agentes livres</button><button data-sub="tr" aria-pressed="${A.sub.merc === 'tr'}">Trocas</button></div></section><section class="card">${body}</section>`;
}
function ligaHTML() {
  const st = S(), t = MY(); let body;
  if (A.sub.liga === 'tab') body = ['L', 'O'].map(c => `<h3 style="margin-top:6px">${E.CONF[c]}</h3><div class="scroll"><table><thead><tr><th>#</th><th>Time</th><th>V</th><th>D</th><th>%</th><th>Saldo</th></tr></thead><tbody>${E.confTable(st, c).map((x, i) => `<tr class="${x === t ? 'me' : ''} ${i === 3 ? 'cut' : ''}"><td>${i + 1}</td><td><span class="row" style="gap:8px">${bd(x, 'xs')}${x.name}${x.human && x !== t ? ` <span class="mu sm">(${name(x.human)})</span>` : ''}</span></td><td>${x.w}</td><td>${x.l}</td><td>${(x.w / (x.w + x.l || 1)).toFixed(3).replace(/^0/, '')}</td><td>${x.pf - x.pa > 0 ? '+' : ''}${x.pf - x.pa}</td></tr>`).join('')}</tbody></table></div>`).join('<div style="height:18px"></div>') + '<p class="mu sm">A linha laranja marca a zona de playoffs (4 por conferência).</p>';
  else if (A.sub.liga === 'po') body = st.po ? st.po.R.map(R => R.map(s => `<div class="pl" style="grid-template-columns:minmax(0,1fr) auto"><div><span class="tag">${s.label}</span><div class="row" style="margin-top:4px">${bd(st.teams[s.a], 'xs')}<b>${st.teams[s.a].name} ${s.wa}</b><span class="mu">×</span><b>${s.wb} ${st.teams[s.b].name}</b>${bd(st.teams[s.b], 'xs')}</div></div><span class="mu sm">${s.wa >= s.need || s.wb >= s.need ? 'encerrada' : 'melhor de ' + (s.need * 2 - 1)}</span></div>`).join('')).join('') + (st.champ ? `<p><b>Campeão:</b> ${st.teams[st.champ].city} ${st.teams[st.champ].name}</p>` : '') : `<p class="mu">Os playoffs começam depois da última rodada. Classificam os 4 melhores de cada conferência.</p>`;
  else if (A.sub.liga === 'res') body = (st.log || []).slice(0, 12).map(d => `<h3 style="margin-top:8px">${esc(d.lab)}</h3>${d.games.map(g => `<div class="pl" style="grid-template-columns:minmax(0,1fr) auto"><span>${st.teams[g.h].name} <b>${g.sh}</b> × <b>${g.sa}</b> ${st.teams[g.a].name}</span><span class="row"><button class="btn sm2" data-box="${g.id}">Súmula</button>${st.teams[g.h].human || st.teams[g.a].human ? `<button class="btn sm2" data-replay="${g.id}">Assistir</button>` : ''}</span></div>`).join('')}`).join('') || '<p class="mu">Nenhum jogo ainda.</p>';
  else { const all = Object.values(st.teams).flatMap(x => x.players.map(p => ({ p, x }))).filter(o => o.p.s.gp >= 3); body = [['pts', 'Pontos'], ['reb', 'Rebotes'], ['ast', 'Assistências']].map(([k, n]) => `<h3 style="margin-top:6px">${n} por jogo</h3><div class="scroll"><table><tbody>${all.sort((a, b) => b.p.s[k] / b.p.s.gp - a.p.s[k] / a.p.s.gp).slice(0, 8).map((o, i) => `<tr class="${o.x === t ? 'me' : ''}"><td>${i + 1}</td><td>${esc(o.p.name)} <span class="mu sm">${o.x.abbr}</span></td><td>${(o.p.s[k] / o.p.s.gp).toFixed(1)}</td></tr>`).join('') || '<tr><td class="mu">Sem jogos ainda</td></tr>'}</tbody></table></div>`).join(''); }
  return `<section class="card"><div class="row wrap"><h2 class="sp">${esc(A.cur.league.name)}</h2><span class="mu sm">código <b>${esc(A.cur.league.code)}</b></span></div><div class="seg"><button data-lg2="tab" aria-pressed="${A.sub.liga === 'tab'}">Tabela</button><button data-lg2="res" aria-pressed="${A.sub.liga === 'res'}">Jogos</button><button data-lg2="po" aria-pressed="${A.sub.liga === 'po'}">Playoffs</button><button data-lg2="ld" aria-pressed="${A.sub.liga === 'ld'}">Líderes</button></div></section><section class="card">${body}</section>
  <div class="row wrap" style="margin-top:14px"><button class="btn red sm2" id="leave">Deixar o cargo</button></div>`;
}

/* ---------- ações ---------- */
function bindLeague() {
  on('#back', () => { A.cur = null; try { localStorage.removeItem('prancheta-liga'); } catch {} loadMe().then(render); });
  on('[data-tab]', b => { A.tab = b.dataset.tab; render(); scrollTo(0, 0); }); on('[data-tab-go]', b => { A.tab = b.dataset.tabGo; render(); scrollTo(0, 0); });
  on('[data-pick]', b => act({ action: 'pick_team', team: b.dataset.pick }, 'Bem-vindo ao cargo!'));
  on('#copy', async () => { const txt = `Entra na minha liga da Prancheta NBA! Código: ${A.cur.league.code} — ${location.origin}`; try { await navigator.clipboard.writeText(txt); toast('Convite copiado.'); } catch { toast(txt); } });
  on('#start', () => act({ action: 'start' }, 'Temporada começou!')); on('#ns', () => act({ action: 'new_season' }, 'Nova temporada!'));
  on('#force', () => act({ action: 'force_day' }, 'Rodada jogada.'));
  on('[data-ans]', b => act({ action: 'press', i: +b.dataset.ans }));
  on('[data-replay]', b => replay(b.dataset.replay)); on('[data-box]', b => boxModal(b.dataset.box)); on('[data-pl]', b => playerModal(+b.dataset.pl));
  const D = A.draft;
  on('#auto', () => { const t = structuredClone(MY()); E.autoRot(t); A.draft = { order: t.order, min: t.min }; render(); });
  on('[data-up]', b => { const i = +b.dataset.up; [D.order[i - 1], D.order[i]] = [D.order[i], D.order[i - 1]]; render(); });
  on('[data-m]', b => { const id = +b.dataset.m; D.min[id] = E.clamp((D.min[id] || 0) + +b.dataset.d, 0, 48); render(); });
  on('#saverot', async () => { await act({ action: 'set_rot', order: D.order, min: D.min }, 'Rotação salva.'); A.draft = null; render(); });
  on('[data-tac]', b => { const t = MY(); act({ action: 'set_tac', tac: { ...t.tac, [b.dataset.tac]: b.dataset.v } }); });
  on('[data-sub]', b => { A.sub.merc = b.dataset.sub; render(); }); on('[data-lg2]', b => { A.sub.liga = b.dataset.lg2; render(); });
  on('[data-sign]', b => act({ action: 'sign', player: +b.dataset.sign }, 'Contratado. Ajuste os minutos no Elenco.'));
  on('[data-tr]', b => { A.trade[b.dataset.tr] = +b.dataset.id; render(); });
  const tt = $('#tt'); if (tt) tt.onchange = () => { A.trade = { to: tt.value || null, give: A.trade.give, get: null }; render(); };
  on('#dotrade', async () => { const r = await act({ action: 'trade', to: A.trade.to, give: A.trade.give, get: A.trade.get }); if (r) { A.trade = { to: null, give: null, get: null }; A.draft = null; render(); } });
  on('[data-tr-ok]', b => act({ action: 'trade_reply', trade: b.dataset.trOk, accept: true }, 'Troca fechada.'));
  on('[data-tr-no]', b => act({ action: 'trade_reply', trade: b.dataset.trNo, accept: false }, 'Proposta recusada.'));
  on('[data-tr-cancel]', b => act({ action: 'trade_reply', trade: b.dataset.trCancel, cancel: true }, 'Proposta cancelada.'));
  on('#leave', () => { openModal(`<h2>Deixar o cargo?</h2><p>O ${MY().name} volta a ser controlado pelo computador e você pode escolher outro time livre.</p><div class="row wrap"><button class="btn" id="cl">Ficar</button><button class="btn red" id="lv">Deixar o cargo</button></div>`); $('#cl').onclick = closeModal; $('#lv').onclick = () => { closeModal(); act({ action: 'leave_team' }); }; });
}
function playerModal(id) {
  const p = pById(id), t = MY(), mine = t && t.players.includes(p), s = p.s;
  openModal(`<div class="row"><span class="pos st" style="width:52px">${p.pos}</span><div class="sp"><h2>${esc(p.name)}</h2><span class="mu">${p.age} anos · US$ ${p.sal.toFixed(1)} mi/temporada</span></div><span class="ovr" style="font-size:28px;padding:2px 10px">${p.ovr}</span></div>
  ${E.AT.map(k => `<div class="attr"><span>${E.ATN[k]}</span><div class="bar"><i style="width:${p[k]}%;background:${p[k] >= 85 ? 'var(--win)' : p[k] >= 70 ? 'var(--bl)' : 'var(--or)'}"></i></div><b>${p[k]}</b></div>`).join('')}
  <div class="card"><div class="row wrap" style="gap:18px"><span>Condição <b>${Math.round(p.cond)}</b></span><span><span class="dot" style="background:${moodC(p.mood)}"></span>Humor <b>${Math.round(p.mood)}</b></span>${p.inj ? `<span style="color:var(--los)">DM: ${p.inj} jogo(s)</span>` : ''}</div><p style="margin:8px 0 0">${s.gp ? `Na liga: ${s.gp} jogos · ${(s.pts / s.gp).toFixed(1)} pts · ${(s.reb / s.gp).toFixed(1)} reb · ${(s.ast / s.gp).toFixed(1)} ast · ${(s.min / s.gp).toFixed(1)} min` : '<span class="mu">Ainda não jogou na liga.</span>'}</p></div>
  <div class="row wrap" style="margin-top:14px"><button class="btn" id="cl">Fechar</button>${mine && t.players.length > 10 ? `<button class="btn red" id="rel">Dispensar</button>` : ''}</div>`);
  $('#cl').onclick = closeModal; const r = $('#rel'); if (r) r.onclick = () => { closeModal(); act({ action: 'release', player: id }, 'Jogador dispensado.'); };
}
async function getGame(gid) { const r = await api({ action: 'game', league: A.cur.league.id, game: gid }); return r.game; }
function boxTable(t, rows) { return `<div class="row" style="margin-top:14px">${bd(t, 'xs')}<b>${t.city} ${t.name}</b></div><div class="scroll"><table><thead><tr><th>Jogador</th><th>Pos</th><th>Min</th><th>Pts</th><th>Reb</th><th>Ast</th><th>Arr</th><th>3pt</th><th>LL</th></tr></thead><tbody>${rows.map(x => `<tr><td>${esc(x.n)}</td><td>${x.pos}</td><td>${Math.round(x.sec / 60)}</td><td><b>${x.pts}</b></td><td>${x.reb}</td><td>${x.ast}</td><td>${x.fgm}/${x.fga}</td><td>${x.tpm}/${x.tpa}</td><td>${x.ftm}/${x.fta}</td></tr>`).join('')}</tbody></table></div>`; }
async function boxModal(gid) {
  try { const g = await getGame(gid), st = S(), h = st.teams[g.home], a = st.teams[g.away];
    openModal(`<h2>Súmula</h2><p class="mu" style="margin:4px 0 0">${esc(g.label)} · ${h.name} ${g.home_score} × ${g.away_score} ${a.name} · quartos: ${g.data.qs.map(q => q.join('-')).join(' / ')}</p>${boxTable(h, g.data.box[0])}${boxTable(a, g.data.box[1])}<button class="btn" id="cl" style="margin-top:14px">Fechar</button>`); $('#cl').onclick = closeModal;
  } catch (e) { toast(e.message); }
}

/* ---------- replay ---------- */
const court = (h, a) => `<svg viewBox="0 0 940 500" role="img" aria-label="Quadra com os arremessos do jogo"><defs><pattern id="pl" width="940" height="30" patternUnits="userSpaceOnUse"><rect width="940" height="30" fill="#dcaa72"/><rect y="28" width="940" height="2" fill="#bf8a55" opacity=".55"/><rect x="310" width="2" height="28" fill="#bf8a55" opacity=".4"/></pattern><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs><rect width="940" height="500" fill="url(#pl)"/><rect width="940" height="500" fill="url(#gl)"/>
 <rect x="8" y="170" width="190" height="160" fill="${a.c1}" opacity=".85"/><rect x="742" y="170" width="190" height="160" fill="${h.c1}" opacity=".85"/><circle cx="470" cy="250" r="60" fill="${h.c1}" opacity=".85"/>
 <g fill="none" stroke="#fff" stroke-width="4"><rect x="8" y="8" width="924" height="484"/><line x1="470" y1="8" x2="470" y2="492"/><circle cx="470" cy="250" r="60"/><circle cx="198" cy="250" r="60"/><circle cx="742" cy="250" r="60"/><rect x="8" y="170" width="190" height="160"/><rect x="742" y="170" width="190" height="160"/><path d="M8 30H140A237 237 0 0 1 140 470H8M932 30H800A237 237 0 0 0 800 470H932"/><path d="M40 220v60M900 220v60"/></g><circle cx="54" cy="250" r="9" fill="none" stroke="#f05a1a" stroke-width="4"/><circle cx="886" cy="250" r="9" fill="none" stroke="#f05a1a" stroke-width="4"/><g id="shots"></g></svg>`;
async function replay(gid) {
  let g; try { g = await getGame(gid); } catch (e) { return toast(e.message); }
  if (!g.data.ev) return boxModal(gid);
  const st = S(), h = st.teams[g.home], a = st.teams[g.away], T = [h, a], me = MY(), mySide = me === h ? 0 : me === a ? 1 : -1;
  L = { g, T, i: 0, tm: null, sp: 0, mySide };
  openModal(`<div class="sb" style="--tc:${(me || h).c1}"><div class="tm">${bd(h)}${h.name}</div><div><div class="sc" id="sc">0 : 0</div><div class="clk" id="clk">1º 12:00</div></div><div class="tm">${bd(a)}${a.name}</div></div><div class="qs" id="qs">${esc(g.label)}</div><div class="court">${court(h, a)}</div>
  <div class="seg" id="spd"><button data-sp="420" aria-pressed="false">1×</button><button data-sp="110" aria-pressed="false">4×</button><button data-sp="0" aria-pressed="false">Pausar</button></div>
  <div class="row" style="margin-top:8px" id="ctl"><button class="btn sm2 sp" id="end">Ir pro fim</button><button class="btn sm2 sp" id="cl">Fechar</button></div><ul class="feed" id="feed"></ul>`, 'full');
  $$('[data-sp]').forEach(b => b.onclick = () => speed(+b.dataset.sp)); $('#cl').onclick = closeModal; $('#end').onclick = () => { speed(0); paint(L.g.data.ev.length); };
  speed(420);
}
function speed(ms) { clearInterval(L.tm); L.sp = ms; $$('[data-sp]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.sp === ms)); if (ms) L.tm = setInterval(() => { paint(L.i + 1); if (L.i >= L.g.data.ev.length) clearInterval(L.tm); }, ms); }
function paint(n) {
  const ev = L.g.data.ev, sh = $('#shots'), f = $('#feed'); if (!f) return;
  for (; L.i < Math.min(n, ev.length); L.i++) {
    const [c, s, txt, pts, s0, s1, x, y, m] = ev[L.i], T = L.T;
    if (x != null) sh.insertAdjacentHTML('beforeend', `<circle class="shot" cx="${x}" cy="${y}" r="9" fill="${m ? T[s].c1 : 'none'}" stroke="${m ? '#fff' : T[s].c1}" stroke-width="${m ? 2.5 : 4}"/>`);
    const li = document.createElement('li'); li.innerHTML = `<span class="c">${esc(c)}</span><span>${s >= 0 ? `<b style="color:${s === L.mySide ? 'var(--orD)' : 'var(--mu)'}">${T[s].abbr}</b> ` : ''}${esc(txt)}</span>${pts ? `<span class="p">+${pts}</span>` : ''}`; if (s < 0) li.style.fontWeight = '700'; f.prepend(li);
    $('#sc').textContent = `${s0} : ${s1}`; $('#clk').textContent = c === 'Final' ? 'Fim de jogo' : c;
  }
  while (f.children.length > 120) f.lastChild.remove();
  if (L.i >= ev.length) { $('#qs').textContent = L.g.data.qs.map((q, i) => `${i < 4 ? i + 1 + 'º' : 'OT'} ${q[0]}-${q[1]}`).join('   '); }
}

/* ---------- início ---------- */
sb.auth.onAuthStateChange((ev, session) => {
  const was = !!A.session; A.session = session;
  if (!session) { A.cur = null; A.me = null; render(); return; }
  if (was) return;
  setTimeout(boot, 0);
});
async function boot() {
  try { await loadMe(); let last = null; try { last = localStorage.getItem('prancheta-liga'); } catch {}
    if (last && A.leagues.some(l => l.id === last)) await loadLeague(last); else render();
  } catch (e) { toast(e.message); render(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && A.cur && !A.busy) loadLeague(A.cur.league.id, true).catch(() => {}); });
poll = setInterval(() => { if (!document.hidden && A.cur && !A.busy && !document.querySelector('.ov')) loadLeague(A.cur.league.id, true).catch(() => {}); }, 45000);
render();
