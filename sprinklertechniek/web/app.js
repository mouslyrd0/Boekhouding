/* Sprinklertechniek — planning & onderhoudsrapporten (TB 80-2025) */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');
let db, useServer = true, saveTimer;
const ui = { maand: null, planView: 'maand', planMonteur: '', planZoek: '', rapZoek: '', rapStatus: '', klantZoek: '', instTab: 'bedrijf' };

/* ---------------- opslag ---------------- */
async function load() {
  try {
    const r = await fetch('/api/data', { cache: 'no-store' });
    if (!r.ok) throw new Error();
    db = await r.json();
  } catch {
    useServer = false;
    db = JSON.parse(localStorage.getItem('sprinklertechniek') || 'null');
  }
  if (!db || !db.instellingen) { db = voorbeeldData(); save(true); }
  migrate();
}
function migrate() {
  const def = standaardInstellingen();
  for (const k in def) if (db.instellingen[k] === undefined) db.instellingen[k] = def[k];
  for (const k in def.bedrijf) if (db.instellingen.bedrijf[k] === undefined) db.instellingen.bedrijf[k] = def.bedrijf[k];
  for (const k in def.rapport) if (db.instellingen.rapport[k] === undefined) db.instellingen.rapport[k] = def.rapport[k];
  db.sjabloon = db.sjabloon || standaardSjabloon();
  ['klanten', 'afspraken', 'rapporten'].forEach(k => db[k] = db[k] || []);
}
function setSaved(t, err) { const el = $('#savestate'); el.textContent = t; el.classList.toggle('err', !!err); }
function save(now) {
  clearTimeout(saveTimer);
  setSaved('Wijzigingen opslaan…');
  const doit = async () => {
    const txt = JSON.stringify(db);
    const tijd = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (useServer) {
      try {
        const r = await fetch('/api/data', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: txt });
        if (!r.ok) throw new Error();
        setSaved('✓ Opgeslagen om ' + tijd);
      } catch { setSaved('⚠ Opslaan mislukt — draait server.py nog?', true); }
    } else {
      try { localStorage.setItem('sprinklertechniek', txt); setSaved('✓ Opgeslagen in browser ' + tijd); }
      catch { setSaved('⚠ Opslag vol — verwijder logo/handtekeningen of gebruik server.py', true); }
    }
  };
  if (now) doit(); else saveTimer = setTimeout(doit, 350);
}

/* ---------------- helpers ---------------- */
const S = () => db.instellingen;
const parseD = s => new Date(s + 'T00:00:00');
const todayIso = () => iso(new Date());
function fmtD(s, opt) { if (!s) return '—'; return parseD(s).toLocaleDateString('nl-NL', opt || { day: 'numeric', month: 'short', year: 'numeric' }); }
const fmtDL = s => fmtD(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const klantById = id => db.klanten.find(k => k.id === id);
const objById = (k, id) => k && k.objecten.find(o => o.id === id);
const typeKleur = t => (S().afspraakTypes.find(x => x.naam === t) || {}).kleur || '#777';
const catBy = c => S().categorieen.find(x => x.code === c) || { naam: c || '—', kleur: '#777' };
const conclKleur = c => (S().conclusies.find(x => x.naam === c) || {}).kleur || '#777';
const opt = (list, val, leeg) => (leeg !== undefined ? `<option value="">${esc(leeg)}</option>` : '') +
  list.map(o => { const v = typeof o === 'object' ? o.v : o, l = typeof o === 'object' ? o.l : o; return `<option value="${esc(v)}"${String(v) === String(val ?? '') ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
function getPath(o, p) { return p.split('.').reduce((a, k) => a == null ? a : a[k], o); }
function setPath(o, p, v) { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach(k => { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; }); a[ks[ks.length - 1]] = v; }
/* Koppelt alle [data-f="pad"] velden binnen root aan obj; elke wijziging wordt direct opgeslagen */
function bind(root, obj, after) {
  $$('[data-f]', root).forEach(el => {
    const p = el.dataset.f, v = getPath(obj, p);
    if (el.type === 'checkbox') el.checked = !!v; else if (el.type !== 'file') el.value = v ?? '';
    const ev = (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'date' || el.type === 'color') ? 'change' : 'input';
    el.addEventListener(ev, () => {
      const val = el.type === 'checkbox' ? el.checked : el.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value;
      setPath(obj, p, val); save(); after && after(p, val, el);
    });
  });
}
const field = (label, path, type = 'text', extra = '') => {
  if (type === 'textarea') return `<label class="f ${extra}">${label}<textarea data-f="${path}"></textarea></label>`;
  if (Array.isArray(type)) return `<label class="f ${extra}">${label}<select data-f="${path}">${opt(type, '', '—')}</select></label>`;
  return `<label class="f ${extra}">${label}<input type="${type}" data-f="${path}"></label>`;
};
function confirmDel(tekst) { return confirm(tekst || 'Weet je zeker dat je dit wilt verwijderen?'); }
function toast(t) { const d = document.createElement('div'); d.textContent = t; Object.assign(d.style, { position: 'fixed', bottom: '20px', right: '20px', background: '#222', color: '#fff', padding: '10px 16px', borderRadius: '8px', zIndex: 99 }); document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }

/* Generieke bewerkbare tabel */
function tableEditor(el, rows, cols, o = {}) {
  const cell = (c, v) => {
    const ty = c.type || 'text';
    if (ty === 'select') { const ops = typeof c.options === 'function' ? c.options() : c.options; return `<select data-k="${c.key}">${opt(ops, v, '—')}</select>`; }
    if (ty === 'checkbox') return `<input type="checkbox" data-k="${c.key}"${v ? ' checked' : ''}>`;
    if (ty === 'textarea') return `<textarea data-k="${c.key}" rows="1">${esc(v)}</textarea>`;
    if (ty === 'color') return `<input type="color" data-k="${c.key}" value="${esc(v || '#8b1a1a')}">`;
    return `<input type="${ty}" data-k="${c.key}" value="${esc(v)}" placeholder="${esc(c.ph || '')}">`;
  };
  const draw = () => {
    el.innerHTML = `<table class="tbl edit"><thead><tr>${cols.map(c => `<th${c.w ? ` style="width:${c.w}"` : ''}>${c.label}</th>`).join('')}<th class="act"></th></tr></thead><tbody>${rows.length ? rows.map((r, i) => `<tr data-i="${i}">${cols.map(c => `<td>${cell(c, r[c.key])}</td>`).join('')}<td class="act">${o.move ? `<button class="ic" data-up title="Omhoog">↑</button><button class="ic" data-down title="Omlaag">↓</button>` : ''}<button class="ic" data-del title="Verwijderen">✕</button></td></tr>`).join('') : `<tr><td colspan="${cols.length + 1}" class="empty">${o.empty || 'Nog geen regels'}</td></tr>`}</tbody></table>
    <div class="btn-row" style="margin-top:8px"><button class="btn sm ghost" data-add>+ ${o.addLabel || 'Regel toevoegen'}</button>${o.extraButtons || ''}</div>`;
  };
  const upd = e => {
    const t = e.target, k = t.dataset.k; if (!k) return;
    const i = +t.closest('tr').dataset.i;
    rows[i][k] = t.type === 'checkbox' ? t.checked : t.value; save(); o.onChange && o.onChange();
  };
  el.oninput = upd; el.onchange = upd;
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-add')) { rows.push(o.newRow ? o.newRow() : {}); draw(); save(); const ins = $$('tbody tr:last-child input, tbody tr:last-child textarea', el); ins[0] && ins[0].focus(); o.onChange && o.onChange(); return; }
    const tr = b.closest('tr'); if (!tr || tr.dataset.i === undefined) return; const i = +tr.dataset.i;
    if (b.hasAttribute('data-del')) { if (o.confirm && !confirmDel()) return; rows.splice(i, 1); }
    else if (b.hasAttribute('data-up') && i > 0) [rows[i - 1], rows[i]] = [rows[i], rows[i - 1]];
    else if (b.hasAttribute('data-down') && i < rows.length - 1) [rows[i + 1], rows[i]] = [rows[i], rows[i + 1]];
    else return;
    draw(); save(); o.onChange && o.onChange();
  };
  draw();
  return { redraw: draw };
}

/* Modal */
function modal(title, body, footer) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="modal-bg"><div class="modal"><header><h2>${title}</h2><button class="ic" data-close style="font-size:18px">✕</button></header><div class="body">${body}</div><footer>${footer || ''}</footer></div></div>`;
  const bg = $('.modal-bg', root);
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', esck); };
  const esck = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esck);
  bg.addEventListener('mousedown', e => { if (e.target === bg) close(); });
  $('[data-close]', root).onclick = close;
  return { el: $('.modal', root), close };
}

/* Handtekeningveld */
function signaturePad(canvas, value, onSave) {
  const ctx = canvas.getContext('2d');
  const fit = () => { const r = canvas.getBoundingClientRect(); canvas.width = r.width * 2; canvas.height = r.height * 2; ctx.scale(2, 2); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.strokeStyle = '#1a2a6c'; if (value) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, r.width, Math.min(r.height, r.width * im.height / im.width)); im.src = value; } };
  requestAnimationFrame(fit);
  let draw = false, last;
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.onpointerdown = e => { draw = true; last = pos(e); canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (!draw) return; const p = pos(e); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p; };
  canvas.onpointerup = () => { if (!draw) return; draw = false; value = canvas.toDataURL('image/png'); onSave(value); };
  return { clear() { ctx.clearRect(0, 0, canvas.width, canvas.height); value = ''; onSave(''); } };
}

/* ---------------- huisstijl ---------------- */
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return '#' + [r, g, b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
}
function applyTheme() {
  const c = S().kleur || '#8b1a1a', st = document.documentElement.style;
  st.setProperty('--primary', c); st.setProperty('--primary-d', shade(c, -.35)); st.setProperty('--primary-l', shade(c, .9));
  const b = S().bedrijf;
  $('#brand').innerHTML = b.logo ? `<img src="${b.logo}" alt=""><div class="bsub">${esc(b.slogan)}</div>`
    : `<div class="bname">${logoSVG('#fff')} ${esc(b.naam)}</div><div class="bsub">${esc(b.slogan)}</div>`;
}
function logoSVG(col, size = 26) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32"><path d="M16 2c5 7 10 12.5 10 18a10 10 0 0 1-20 0C6 14.5 11 9 16 2z" fill="${col}"/><path d="M11 21a5 5 0 0 0 5 5" stroke="${col === '#fff' ? 'var(--primary)' : '#fff'}" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
}

/* ---------------- router ---------------- */
window.addEventListener('hashchange', render);
function render() {
  const [, view = 'dashboard', id] = location.hash.split('/');
  document.body.classList.toggle('printmode', view === 'print');
  $$('nav a').forEach(a => a.classList.toggle('active', a.dataset.nav === view || (view === 'rapport' && a.dataset.nav === 'rapporten') || (view === 'klant' && a.dataset.nav === 'klanten')));
  window.scrollTo(0, 0);
  ({ dashboard: viewDashboard, planning: viewPlanning, rapporten: viewRapporten, rapport: viewRapport, klanten: viewKlanten, klant: viewKlant, instellingen: viewInstellingen, print: viewPrint }[view] || viewDashboard)(id);
}

/* ================= OVERZICHT ================= */
function viewDashboard() {
  const t = todayIso(), week = iso(addDays(new Date(), 7));
  const komend = db.afspraken.filter(a => a.datum >= t && a.status !== 'Geannuleerd').sort((a, b) => (a.datum + a.start).localeCompare(b.datum + b.start));
  const dezeWeek = komend.filter(a => a.datum <= week);
  const concept = db.rapporten.filter(r => r.status !== 'Definitief');
  const open = [];
  db.rapporten.forEach(r => (r.tekortkomingen || []).forEach(tk => { if (!tk.hersteld) open.push({ r, tk }); }));
  const order = { E: 0, T: 1, A: 2 };
  open.sort((a, b) => (order[a.tk.categorie] ?? 9) - (order[b.tk.categorie] ?? 9));
  const zonderRapport = db.afspraken.filter(a => a.datum <= t && !a.rapportId && a.status !== 'Geannuleerd' && !/offerte/i.test(a.type));
  app.innerHTML = `
  <div class="head"><div><h1>Goedendag 👋</h1><div class="sub">${fmtDL(t)} — ${esc(S().bedrijf.naam)}</div></div><div class="sp"></div>
    <button class="btn ghost" id="nw-r">+ Onderhoudsrapport</button><button class="btn" id="nw-a">+ Nieuwe afspraak</button></div>
  <div class="stats">
    <div class="stat"><b>${dezeWeek.length}</b><span>Afspraken komende 7 dagen</span></div>
    <div class="stat"><b>${concept.length}</b><span>Rapporten in concept</span></div>
    <div class="stat" style="border-left-color:var(--bad)"><b>${open.filter(o => o.tk.categorie === 'E').length} / ${open.length}</b><span>Ernstige / open tekortkomingen</span></div>
    <div class="stat"><b>${db.klanten.length}</b><span>Klanten (${db.klanten.reduce((n, k) => n + k.objecten.length, 0)} objecten)</span></div>
  </div>
  <div class="cols">
    <div class="card"><h2>Komende afspraken<span class="sp"></span><a href="#/planning" class="btn sm ghost">Planning</a></h2>
      ${komend.slice(0, 8).map(afspraakRegel).join('') || '<div class="empty">Geen komende afspraken</div>'}</div>
    <div>
      <div class="card"><h2>Openstaande tekortkomingen</h2>
        ${open.length ? `<table class="tbl click"><thead><tr><th>Cat.</th><th>Omschrijving</th><th>Klant</th><th>Termijn</th></tr></thead><tbody>${open.slice(0, 10).map(({ r, tk }) => `<tr data-r="${r.id}"><td><span class="badge" style="background:${catBy(tk.categorie).kleur};color:#fff">${esc(catBy(tk.categorie).naam)}</span></td><td>${esc(tk.omschrijving)}</td><td>${esc(klantById(r.klantId)?.naam)}</td><td>${esc(tk.termijn)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Geen openstaande tekortkomingen 🎉</div>'}
      </div>
      <div class="card"><h2>Rapporten in concept</h2>
        ${concept.map(r => `<div class="list-item" style="cursor:pointer" data-r="${r.id}"><div class="grow"><b>${esc(r.nummer)}</b> — ${esc(klantById(r.klantId)?.naam)}<div class="hint">${esc(r.onderhoudsType)} · ${fmtD(r.datum)} · ${voortgang(r).pct}% ingevuld</div><div class="progress"><div style="width:${voortgang(r).pct}%"></div></div></div><span class="badge warn">Concept</span></div>`).join('') || '<div class="empty">Alle rapporten zijn definitief</div>'}
      </div>
      ${zonderRapport.length ? `<div class="card"><h2>Uitgevoerd, nog zonder rapport</h2>${zonderRapport.map(afspraakRegel).join('')}</div>` : ''}
    </div>
  </div>`;
  $('#nw-a').onclick = () => afspraakModal();
  $('#nw-r').onclick = () => nieuwRapportModal();
  $$('[data-r]', app).forEach(el => el.onclick = () => location.hash = '#/rapport/' + el.dataset.r);
  $$('[data-a]', app).forEach(el => el.onclick = () => afspraakModal(el.dataset.a));
}
function afspraakRegel(a) {
  const k = klantById(a.klantId), o = objById(k, a.objectId), d = parseD(a.datum);
  return `<div class="list-item" style="cursor:pointer" data-a="${a.id}"><div class="datebox"><small>${d.toLocaleDateString('nl-NL', { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('nl-NL', { month: 'short' })}</small></div>
  <div class="grow"><b>${esc(k?.naam || '—')}</b> <span class="hint">${esc(o?.naam || '')}</span><div class="hint">${esc(a.start)}–${esc(a.eind)} · ${esc(a.monteur)} · ${esc(a.omschrijving)}</div></div>
  <span class="badge" style="background:${typeKleur(a.type)};color:#fff">${esc(a.type)}</span>${statusBadge(a.status)}</div>`;
}
function statusBadge(s) { const c = { Uitgevoerd: 'ok', Bevestigd: 'info', Geannuleerd: 'bad', Onderweg: 'warn', Definitief: 'ok', Concept: 'warn' }[s] || ''; return `<span class="badge ${c}">${esc(s)}</span>`; }

/* ================= PLANNING ================= */
function viewPlanning() {
  if (!ui.maand) { const d = new Date(); ui.maand = new Date(d.getFullYear(), d.getMonth(), 1); }
  const m = ui.maand;
  app.innerHTML = `
  <div class="head"><h1>Planning</h1><div class="sp"></div>
    <div class="seg"><button data-v="maand" class="${ui.planView === 'maand' ? 'on' : ''}">Maand</button><button data-v="lijst" class="${ui.planView === 'lijst' ? 'on' : ''}">Lijst</button></div>
    <button class="btn" id="nw-a">+ Nieuwe afspraak</button></div>
  <div class="toolbar">
    ${ui.planView === 'maand' ? `<button class="btn ghost sm" id="prev">◀</button><b style="min-width:150px;text-align:center;font-size:16px;text-transform:capitalize">${m.toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' })}</b><button class="btn ghost sm" id="next">▶</button><button class="btn ghost sm" id="tdy">Vandaag</button>` : `<input id="pz" placeholder="Zoek klant, omschrijving…" value="${esc(ui.planZoek)}">`}
    <span class="sp" style="flex:1"></span>
    <select id="pm">${opt(S().monteurs.map(x => x.naam), ui.planMonteur, 'Alle monteurs')}</select>
  </div>
  <div id="plan"></div>
  <div class="legend">${S().afspraakTypes.map(t => `<span><i style="background:${t.kleur}"></i>${esc(t.naam)}</span>`).join('')}</div>`;
  $$('.seg button', app).forEach(b => b.onclick = () => { ui.planView = b.dataset.v; viewPlanning(); });
  $('#nw-a').onclick = () => afspraakModal();
  $('#pm').onchange = e => { ui.planMonteur = e.target.value; viewPlanning(); };
  const lijst = db.afspraken.filter(a => !ui.planMonteur || a.monteur === ui.planMonteur);
  if (ui.planView === 'maand') {
    $('#prev').onclick = () => { ui.maand = new Date(m.getFullYear(), m.getMonth() - 1, 1); viewPlanning(); };
    $('#next').onclick = () => { ui.maand = new Date(m.getFullYear(), m.getMonth() + 1, 1); viewPlanning(); };
    $('#tdy').onclick = () => { ui.maand = null; viewPlanning(); };
    const start = addDays(m, -((m.getDay() + 6) % 7)), t = todayIso();
    let h = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map(d => `<div class="dow">${d}</div>`).join('');
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i), ds = iso(d);
      const items = lijst.filter(a => a.datum === ds).sort((a, b) => a.start.localeCompare(b.start));
      h += `<div class="day${d.getMonth() !== m.getMonth() ? ' out' : ''}${ds === t ? ' today' : ''}" data-d="${ds}"><span class="num">${d.getDate()}</span>
        ${items.map(a => `<span class="chip${a.status === 'Uitgevoerd' || a.status === 'Geannuleerd' ? ' done' : ''}" data-a="${a.id}" style="background:${typeKleur(a.type)}" title="${esc(a.type + ' — ' + (klantById(a.klantId)?.naam || '') + ' — ' + a.monteur)}">${esc(a.start)} ${esc(klantById(a.klantId)?.naam || '?')}</span>`).join('')}</div>`;
    }
    $('#plan').innerHTML = `<div class="cal">${h}</div>`;
    $$('.day', app).forEach(el => el.onclick = e => { const c = e.target.closest('[data-a]'); c ? afspraakModal(c.dataset.a) : afspraakModal(null, el.dataset.d); });
  } else {
    $('#pz').oninput = e => { ui.planZoek = e.target.value; drawLijst(); };
    const drawLijst = () => {
      const z = ui.planZoek.toLowerCase();
      const rows = lijst.filter(a => !z || JSON.stringify([a, klantById(a.klantId)?.naam]).toLowerCase().includes(z)).sort((a, b) => (b.datum + b.start).localeCompare(a.datum + a.start));
      $('#plan').innerHTML = `<div class="card" style="padding:6px 12px"><table class="tbl click"><thead><tr><th>Datum</th><th>Tijd</th><th>Klant / object</th><th>Type</th><th>Monteur</th><th>Status</th><th>Rapport</th></tr></thead><tbody>
      ${rows.map(a => { const k = klantById(a.klantId), r = db.rapporten.find(x => x.id === a.rapportId); return `<tr data-a="${a.id}"><td>${fmtD(a.datum, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td><td>${esc(a.start)}–${esc(a.eind)}</td><td><b>${esc(k?.naam)}</b><div class="hint">${esc(objById(k, a.objectId)?.naam || '')}</div></td><td><span class="badge" style="background:${typeKleur(a.type)};color:#fff">${esc(a.type)}</span></td><td>${esc(a.monteur)}</td><td>${statusBadge(a.status)}</td><td>${r ? `<a href="#/rapport/${r.id}" onclick="event.stopPropagation()">${esc(r.nummer)}</a>` : '—'}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Geen afspraken gevonden</td></tr>'}</tbody></table></div>`;
      $$('[data-a]', app).forEach(el => el.onclick = () => afspraakModal(el.dataset.a));
    };
    drawLijst();
  }
}

function afspraakModal(id, datum) {
  const bestaand = db.afspraken.find(a => a.id === id);
  const a = bestaand ? clone(bestaand) : { id: uid(), klantId: '', objectId: '', datum: datum || todayIso(), start: '08:00', eind: '12:00', type: S().afspraakTypes[0]?.naam || '', monteur: S().monteurs[0]?.naam || '', status: S().afspraakStatussen[0] || 'Gepland', omschrijving: '', notities: '', rapportId: '' };
  const rapport = db.rapporten.find(r => r.id === a.rapportId);
  const m = modal(bestaand ? 'Afspraak bewerken' : 'Nieuwe afspraak', `
    <div class="grid g2">
      <label class="f">Klant<select data-x="klantId">${opt(db.klanten.map(k => ({ v: k.id, l: k.naam })), a.klantId, '— kies klant —')}</select></label>
      <label class="f">Object / locatie<select data-x="objectId"></select></label>
      <label class="f">Datum<input type="date" data-x="datum"></label>
      <div class="grid g2" style="gap:8px"><label class="f">Van<input type="time" data-x="start"></label><label class="f">Tot<input type="time" data-x="eind"></label></div>
      <label class="f">Soort afspraak<select data-x="type">${opt(S().afspraakTypes.map(t => t.naam), a.type)}</select></label>
      <label class="f">Monteur<select data-x="monteur">${opt(S().monteurs.map(t => t.naam), a.monteur, '—')}</select></label>
      <label class="f">Status<select data-x="status">${opt(S().afspraakStatussen, a.status)}</select></label>
      <label class="f">Rapport<div style="padding-top:6px">${rapport ? `<a href="#/rapport/${rapport.id}">${esc(rapport.nummer)}</a> ${statusBadge(rapport.status)}` : '<span class="hint">Nog geen rapport</span>'}</div></label>
      <label class="f wide">Omschrijving werkzaamheden<input data-x="omschrijving"></label>
      <label class="f wide">Notities (toegang, contactpersoon, materialen…)<textarea data-x="notities"></textarea></label>
    </div><div id="kinfo" class="hint" style="margin-top:10px"></div>`,
    `${bestaand ? '<button class="btn danger" id="del">Verwijderen</button>' : ''}<span class="sp"></span>
     ${a.klantId || true ? `<button class="btn ghost" id="rap">${rapport ? 'Open rapport' : 'Opslaan + rapport maken'}</button>` : ''}
     <button class="btn ghost" data-close2>Annuleren</button><button class="btn" id="ok">Opslaan</button>`);
  const el = m.el;
  const fillObj = () => {
    const k = klantById(a.klantId);
    $('[data-x=objectId]', el).innerHTML = opt((k?.objecten || []).map(o => ({ v: o.id, l: o.naam })), a.objectId, k ? undefined : '— kies eerst klant —');
    if (k && !k.objecten.find(o => o.id === a.objectId)) a.objectId = k.objecten[0]?.id || '';
    $('[data-x=objectId]', el).value = a.objectId;
    $('#kinfo', el).innerHTML = k ? `📞 ${esc(k.telefoon)} · ${esc(k.contact)} · ${esc(k.adres)}, ${esc(k.plaats)}${k.notities ? `<br>ℹ️ ${esc(k.notities)}` : ''}` : '';
  };
  $$('[data-x]', el).forEach(i => { i.value = a[i.dataset.x] ?? ''; i.addEventListener('change', () => { a[i.dataset.x] = i.value; if (i.dataset.x === 'klantId') fillObj(); }); i.addEventListener('input', () => a[i.dataset.x] = i.value); });
  fillObj();
  const opslaan = () => {
    if (!a.klantId) { alert('Kies eerst een klant.'); return false; }
    if (bestaand) Object.assign(bestaand, a); else db.afspraken.push(a);
    save(); return true;
  };
  $('[data-close2]', el).onclick = m.close;
  $('#ok', el).onclick = () => { if (opslaan()) { m.close(); render(); } };
  if (bestaand) $('#del', el).onclick = () => { if (confirmDel('Afspraak verwijderen? (een gekoppeld rapport blijft bestaan)')) { db.afspraken.splice(db.afspraken.indexOf(bestaand), 1); save(); m.close(); render(); } };
  $('#rap', el).onclick = () => {
    if (rapport) { m.close(); location.hash = '#/rapport/' + rapport.id; return; }
    if (!opslaan()) return;
    const doel = db.afspraken.find(x => x.id === a.id);
    const typeNaam = S().onderhoudsTypen.find(t => t.naam === a.type) ? a.type : (S().onderhoudsTypen[0]?.naam || '');
    const r = maakRapport(db, { klantId: a.klantId, objectId: a.objectId, afspraakId: a.id, type: typeNaam, datum: a.datum, monteur: a.monteur });
    db.rapporten.push(r); doel.rapportId = r.id; save(); m.close(); location.hash = '#/rapport/' + r.id;
  };
}

/* ================= RAPPORTEN ================= */
function voortgang(r) {
  let tot = 0, ing = 0, afw = 0;
  r.checklist.forEach(s => s.items.forEach(i => { tot++; if (i.status) ing++; if (i.status === 'afw') afw++; }));
  return { tot, ing, afw, pct: tot ? Math.round(ing / tot * 100) : 0 };
}
function viewRapporten() {
  app.innerHTML = `<div class="head"><h1>Onderhoudsrapporten</h1><div class="sp"></div><button class="btn" id="nw">+ Nieuw onderhoudsrapport</button></div>
  <div class="toolbar"><input id="z" placeholder="Zoek op nummer, klant, plaats…" value="${esc(ui.rapZoek)}"><select id="st">${opt(['Concept', 'Definitief'], ui.rapStatus, 'Alle statussen')}</select></div>
  <div class="card" style="padding:6px 12px" id="lst"></div>`;
  $('#nw').onclick = () => nieuwRapportModal();
  $('#z').oninput = e => { ui.rapZoek = e.target.value; draw(); };
  $('#st').onchange = e => { ui.rapStatus = e.target.value; draw(); };
  const draw = () => {
    const z = ui.rapZoek.toLowerCase();
    const rows = db.rapporten.filter(r => (!ui.rapStatus || r.status === ui.rapStatus) && (!z || [r.nummer, klantById(r.klantId)?.naam, klantById(r.klantId)?.plaats, r.onderhoudsType, r.monteur].join(' ').toLowerCase().includes(z))).sort((a, b) => b.datum.localeCompare(a.datum) || b.nummer.localeCompare(a.nummer));
    $('#lst').innerHTML = `<table class="tbl click"><thead><tr><th>Nummer</th><th>Datum</th><th>Klant / object</th><th>Type</th><th>Monteur</th><th>Voortgang</th><th>Conclusie</th><th>Status</th><th></th></tr></thead><tbody>
    ${rows.map(r => { const k = klantById(r.klantId), v = voortgang(r), open = (r.tekortkomingen || []).filter(t => !t.hersteld).length; return `<tr data-r="${r.id}"><td><b>${esc(r.nummer)}</b></td><td>${fmtD(r.datum)}</td><td><b>${esc(k?.naam || '—')}</b><div class="hint">${esc(objById(k, r.objectId)?.naam || '')}</div></td><td>${esc(r.onderhoudsType)}</td><td>${esc(r.monteur)}</td><td style="min-width:110px">${v.ing}/${v.tot}${v.afw ? ` · <span style="color:var(--bad)">${v.afw} afw.</span>` : ''}<div class="progress"><div style="width:${v.pct}%"></div></div></td><td>${r.conclusie ? `<span class="badge" style="background:${conclKleur(r.conclusie)};color:#fff" title="${esc(r.conclusie)}">${esc(r.conclusie.split(/[;—]/)[0].slice(0, 32))}</span>` : '—'}${open ? `<div class="hint">${open} open tekortk.</div>` : ''}</td><td>${statusBadge(r.status)}</td><td class="act"><a class="btn sm ghost" href="#/print/${r.id}" onclick="event.stopPropagation()">PDF</a></td></tr>`; }).join('') || '<tr><td colspan="9" class="empty">Geen rapporten gevonden</td></tr>'}</tbody></table>`;
    $$('[data-r]', app).forEach(el => el.onclick = () => location.hash = '#/rapport/' + el.dataset.r);
  };
  draw();
}

function nieuwRapportModal(vooraf = {}) {
  const v = { klantId: vooraf.klantId || '', objectId: vooraf.objectId || '', type: S().onderhoudsTypen[0]?.naam || '', datum: todayIso(), monteur: S().monteurs[0]?.naam || '', afspraakId: '' };
  const m = modal('Nieuw onderhoudsrapport', `<div class="grid g2">
    <label class="f">Klant<select data-x="klantId">${opt(db.klanten.map(k => ({ v: k.id, l: k.naam })), v.klantId, '— kies klant —')}</select></label>
    <label class="f">Object<select data-x="objectId"></select></label>
    <label class="f">Onderhoudstype<select data-x="type">${opt(S().onderhoudsTypen.map(t => t.naam), v.type)}</select></label>
    <label class="f">Datum<input type="date" data-x="datum" value="${v.datum}"></label>
    <label class="f">Monteur<select data-x="monteur">${opt(S().monteurs.map(t => t.naam), v.monteur, '—')}</select></label>
    <label class="f">Koppelen aan afspraak<select data-x="afspraakId"></select></label></div>
    <p class="hint">De checklist wordt opgebouwd uit het sjabloon (Instellingen › Checklist-sjabloon) op basis van het onderhoudstype en de componenten van het object. Je kunt daarna alles nog aanpassen.</p>`,
    `<span class="sp"></span><button class="btn ghost" data-c>Annuleren</button><button class="btn" id="ok">Rapport aanmaken</button>`);
  const el = m.el;
  const fill = () => {
    const k = klantById(v.klantId);
    $('[data-x=objectId]', el).innerHTML = opt((k?.objecten || []).map(o => ({ v: o.id, l: o.naam })), v.objectId);
    if (k && !k.objecten.find(o => o.id === v.objectId)) v.objectId = k.objecten[0]?.id || '';
    const afs = db.afspraken.filter(a => a.klantId === v.klantId && !a.rapportId);
    $('[data-x=afspraakId]', el).innerHTML = opt(afs.map(a => ({ v: a.id, l: `${fmtD(a.datum)} — ${a.type}` })), v.afspraakId, '— geen —');
  };
  $$('[data-x]', el).forEach(i => { i.value = v[i.dataset.x]; i.onchange = () => { v[i.dataset.x] = i.value; if (i.dataset.x === 'klantId') fill(); if (i.dataset.x === 'afspraakId' && i.value) { const a = db.afspraken.find(x => x.id === i.value); v.datum = a.datum; v.monteur = a.monteur; $('[data-x=datum]', el).value = a.datum; $('[data-x=monteur]', el).value = a.monteur; } }; });
  fill();
  $('[data-c]', el).onclick = m.close;
  $('#ok', el).onclick = () => {
    if (!v.klantId) return alert('Kies een klant.');
    const r = maakRapport(db, v); db.rapporten.push(r);
    if (v.afspraakId) db.afspraken.find(a => a.id === v.afspraakId).rapportId = r.id;
    save(); m.close(); location.hash = '#/rapport/' + r.id;
  };
}

function viewRapport(id) {
  const r = db.rapporten.find(x => x.id === id);
  if (!r) { app.innerHTML = '<div class="card">Rapport niet gevonden. <a href="#/rapporten">Terug</a></div>'; return; }
  const k = klantById(r.klantId), o = objById(k, r.objectId);
  const ints = S().intervallen.map(i => ({ v: i.code, l: i.code }));
  app.innerHTML = `
  <div class="sticky-actions"><div class="head" style="margin:0">
    <a href="#/rapporten" class="btn ghost sm">← Rapporten</a>
    <div><h1>${esc(r.nummer)}</h1><div class="sub">${esc(k?.naam || '—')} · ${esc(o?.naam || '')}</div></div>
    <span id="vg" class="hint"></span><div class="sp"></div>
    <button class="btn ghost sm" id="dup">Dupliceren</button><button class="btn danger sm" id="del">Verwijderen</button>
    <a class="btn" href="#/print/${r.id}">⤓ Opslaan als PDF</a></div></div>

  <div class="card"><h2>Rapportgegevens</h2><div class="grid">
    ${field('Rapportnummer', 'nummer')}${field('Datum onderhoud', 'datum', 'date')}
    ${field('Onderhoudstype', 'onderhoudsType', S().onderhoudsTypen.map(t => t.naam))}${field('Status', 'status', ['Concept', 'Definitief'])}
    ${field('Monteur', 'monteur', S().monteurs.map(m => m.naam))}${field('Bestede uren', 'uren')}
    ${field('Referentie / ordernummer klant', 'referentie')}${field('Aanwezig namens klant', 'aanwezig')}
    ${field('Volgend onderhoud', 'volgendOnderhoud', 'date')}
    <label class="f">Klant<select id="kl">${opt(db.klanten.map(x => ({ v: x.id, l: x.naam })), r.klantId)}</select></label>
    <label class="f">Object<select id="ob">${opt((k?.objecten || []).map(x => ({ v: x.id, l: x.naam })), r.objectId)}</select></label>
  </div></div>

  <div class="card"><h2>Installatiegegevens<span class="sp"></span><button class="btn sm ghost" id="ovn">↻ Overnemen van object</button></h2>
    <div class="grid">${instVelden('installatie.')}</div>
    <div style="margin-top:12px"><b class="hint">Aanwezige componenten</b><div class="btn-row" style="margin-top:6px">${S().componenten.map(c => `<label class="chk"><input type="checkbox" data-f="installatie.comp.${c.code}">${esc(c.naam)}</label>`).join('')}</div></div>
  </div>

  <div class="card"><h2>Onderhoudschecklist <span class="badge red">${esc(S().rapport.norm.split('—')[0].trim())}</span><span class="sp"></span>
    <button class="btn sm ghost" id="herbouw" title="Checklist opnieuw opbouwen uit sjabloon">↻ Opnieuw uit sjabloon</button><button class="btn sm ghost" id="secadd">+ Sectie</button></h2>
    <p class="hint" style="margin-top:-6px">Status per controlepunt: <b>Goed</b>, <b>Afwijking</b>, <b>N.v.t.</b> of open. Teksten, interval en opmerkingen zijn direct te bewerken. Bij een afwijking kun je met één klik een tekortkoming aanmaken.</p>
    <div id="cl"></div></div>

  <div class="card"><h2>Kleppenstations</h2><div id="kp"></div></div>
  <div class="card"><h2>Metingen</h2><div id="mt"></div></div>
  <div class="card"><h2>Tekortkomingen & aanbevelingen</h2>
    <div class="hint" style="margin-bottom:8px">${S().categorieen.map(c => `<span class="badge" style="background:${c.kleur};color:#fff">${esc(c.code)} — ${esc(c.naam)}</span> ${esc(c.omschrijving)}`).join('<br>')}</div><div id="tk"></div></div>
  <div class="card"><h2>Gebruikte materialen / vervangen onderdelen</h2><div id="mat"></div></div>

  <div class="card"><h2>Conclusie</h2><div class="grid g2">
    <label class="f wide">Eindoordeel<select data-f="conclusie">${opt(S().conclusies.map(c => c.naam), r.conclusie, '— kies conclusie —')}</select></label>
    ${field('Samenvatting werkzaamheden en bevindingen', 'samenvatting', 'textarea', 'wide')}
    ${field('Overige opmerkingen / advies', 'opmerkingen', 'textarea', 'wide')}
  </div></div>

  <div class="card"><h2>Ondertekening</h2><div class="cols">
    <div><label class="f">Monteur (${esc(r.monteur || '—')})</label><canvas class="sig" id="sigM"></canvas><button class="btn sm ghost" id="clrM" style="margin-top:6px">Wissen</button></div>
    <div>${field('Naam opdrachtgever / vertegenwoordiger', 'naamKlant')}<canvas class="sig" id="sigK" style="margin-top:6px"></canvas><button class="btn sm ghost" id="clrK" style="margin-top:6px">Wissen</button></div>
  </div><p class="hint">Teken met muis, pen of vinger. De handtekening wordt automatisch opgeslagen.</p></div>`;

  bind(app, r, (p) => { if (p === 'monteur' || p === 'nummer') viewRapport(id); if (p.startsWith('installatie.comp')) toast('Tip: gebruik "Opnieuw uit sjabloon" om de checklist aan te passen aan de componenten'); });
  const vg = () => { const v = voortgang(r); $('#vg').innerHTML = `${v.ing}/${v.tot} gecontroleerd · ${v.afw} afwijking(en)`; };
  vg();
  $('#kl').onchange = e => { r.klantId = e.target.value; r.objectId = klantById(r.klantId).objecten[0]?.id || ''; save(); viewRapport(id); };
  $('#ob').onchange = e => { r.objectId = e.target.value; save(); viewRapport(id); };
  $('#ovn').onclick = () => { const ob = objById(klantById(r.klantId), r.objectId); if (!ob) return; if (!confirm('Installatiegegevens en kleppenstations overnemen van het object? Ingevulde meetwaarden bij kleppen gaan verloren.')) return; r.installatie = clone(ob.installatie); r.kleppen = ob.kleppen.map(x => ({ nr: x.nr, type: x.type, locatie: x.locatie, sprinklers: x.sprinklers || '', drukBoven: '', drukOnder: '', alarm: '', doormelding: '', opmerking: '' })); save(); viewRapport(id); };
  $('#herbouw').onclick = () => { if (!confirm('Checklist opnieuw opbouwen uit het sjabloon voor "' + r.onderhoudsType + '"? Bestaande statussen en opmerkingen van gelijke punten blijven behouden.')) return; const oud = {}; r.checklist.forEach(s => s.items.forEach(i => { if (i.bron) oud[i.bron] = i; })); r.checklist = bouwChecklist(db, r.onderhoudsType, r.installatie.comp); r.checklist.forEach(s => s.items.forEach(i => { const x = oud[i.bron]; if (x) { i.status = x.status; i.opmerking = x.opmerking; } })); save(); drawCL(); vg(); };
  $('#secadd').onclick = () => { r.checklist.push({ id: uid(), titel: 'Nieuwe sectie', items: [{ id: uid(), tekst: '', interval: 'A', status: '', opmerking: '' }] }); save(); drawCL(); };
  $('#dup').onclick = () => { const n = clone(r); n.id = uid(); n.nummer = volgendRapportNummer(db, todayIso()); n.datum = todayIso(); n.status = 'Concept'; n.afspraakId = ''; n.handtekeningKlant = ''; n.handtekeningMonteur = ''; n.checklist.forEach(s => s.items.forEach(i => { i.status = ''; i.opmerking = ''; })); n.metingen.forEach(m => m.waarde = ''); n.kleppen.forEach(x => Object.assign(x, { drukBoven: '', drukOnder: '', alarm: '', doormelding: '', opmerking: '' })); n.tekortkomingen = n.tekortkomingen.filter(t => !t.hersteld); n.materialen = []; n.conclusie = ''; db.rapporten.push(n); save(); toast('Rapport gedupliceerd (open tekortkomingen meegenomen)'); location.hash = '#/rapport/' + n.id; };
  $('#del').onclick = () => { if (!confirmDel('Rapport ' + r.nummer + ' definitief verwijderen?')) return; db.rapporten.splice(db.rapporten.indexOf(r), 1); db.afspraken.forEach(a => { if (a.rapportId === r.id) a.rapportId = ''; }); save(); location.hash = '#/rapporten'; };

  // checklist
  const drawCL = () => {
    const cl = $('#cl');
    cl.innerHTML = r.checklist.map((s, si) => {
      const ok = s.items.filter(i => i.status).length;
      return `<div class="cl-sec" data-s="${si}"><div class="cl-head"><input value="${esc(s.titel)}" data-st><span class="cl-count">${ok}/${s.items.length}</span>
        <button class="btn sm ghost" data-allok title="Alle open punten op Goed">Alles goed</button><button class="btn sm ghost" data-allnvt>Sectie n.v.t.</button>
        <button class="ic" data-sup title="Omhoog">↑</button><button class="ic" data-sdel title="Sectie verwijderen">✕</button></div>
        ${s.items.map((it, ii) => `<div class="cl-row ${it.status === 'afw' ? 'afw' : ''}" data-i="${ii}">
          <textarea class="txt" rows="1" data-k="tekst" placeholder="Controlepunt…">${esc(it.tekst)}</textarea>
          <select data-k="interval" title="Interval">${opt(ints, it.interval)}</select>
          <div class="st">${[['ok', '✓ Goed'], ['afw', '✗ Afwijking'], ['nvt', 'N.v.t.'], ['', 'Open']].map(([v, l]) => `<button data-sv="${v}" class="${v || 'open'}${it.status === v ? ' on' : ''}">${l}</button>`).join('')}</div>
          <textarea rows="1" data-k="opmerking" placeholder="Opmerking / bevinding">${esc(it.opmerking)}</textarea>
          <div style="white-space:nowrap;text-align:right">${it.status === 'afw' ? '<button class="btn sm ghost" data-tk title="Tekortkoming aanmaken">→ Tekortk.</button>' : ''}<button class="ic" data-idel title="Verwijderen">✕</button></div>
        </div>`).join('')}
        <div style="padding:6px 12px;border-top:1px solid var(--line)"><button class="btn sm ghost" data-iadd>+ Controlepunt</button></div></div>`;
    }).join('') || '<div class="empty">Geen controlepunten — voeg een sectie toe of bouw opnieuw uit sjabloon.</div>';
  };
  drawCL();
  const cl = $('#cl');
  const loc = e => { const sec = e.target.closest('[data-s]'); const row = e.target.closest('[data-i]'); return { s: sec && r.checklist[+sec.dataset.s], si: sec && +sec.dataset.s, it: sec && row && r.checklist[+sec.dataset.s].items[+row.dataset.i], ii: row && +row.dataset.i }; };
  cl.addEventListener('input', e => { const { s, it } = loc(e); if (e.target.hasAttribute('data-st')) { s.titel = e.target.value; save(); } else if (it && e.target.dataset.k) { it[e.target.dataset.k] = e.target.value; save(); } });
  cl.addEventListener('change', e => { const { it } = loc(e); if (it && e.target.dataset.k) { it[e.target.dataset.k] = e.target.value; save(); } });
  cl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { s, si, it, ii } = loc(e);
    if (b.dataset.sv !== undefined) { it.status = b.dataset.sv; }
    else if (b.hasAttribute('data-allok')) s.items.forEach(i => { if (!i.status) i.status = 'ok'; });
    else if (b.hasAttribute('data-allnvt')) s.items.forEach(i => i.status = 'nvt');
    else if (b.hasAttribute('data-sdel')) { if (!confirmDel('Sectie "' + s.titel + '" verwijderen?')) return; r.checklist.splice(si, 1); }
    else if (b.hasAttribute('data-sup')) { if (si > 0) [r.checklist[si - 1], r.checklist[si]] = [r.checklist[si], r.checklist[si - 1]]; }
    else if (b.hasAttribute('data-idel')) s.items.splice(ii, 1);
    else if (b.hasAttribute('data-iadd')) { s.items.push({ id: uid(), tekst: '', interval: 'A', status: '', opmerking: '' }); }
    else if (b.hasAttribute('data-tk')) { r.tekortkomingen.push({ id: uid(), omschrijving: it.tekst + (it.opmerking ? ' — ' + it.opmerking : ''), locatie: '', categorie: 'T', actie: '', termijn: catBy('T').termijn || '', hersteld: false }); tkEd.redraw(); toast('Tekortkoming toegevoegd'); save(); return; }
    else return;
    save(); drawCL(); vg();
    if (b.hasAttribute('data-iadd')) { const ins = $$(`[data-s="${si}"] .cl-row .txt`, cl).slice(-1); ins[0] && ins[0].focus(); }
  });

  tableEditor($('#kp'), r.kleppen, [
    { key: 'nr', label: 'Nr.', w: '60px' }, { key: 'type', label: 'Type' }, { key: 'locatie', label: 'Locatie' },
    { key: 'drukBoven', label: 'Druk boven (bar)', w: '110px' }, { key: 'drukOnder', label: 'Druk onder (bar)', w: '110px' },
    { key: 'alarm', label: 'Alarmtest', type: 'select', options: ['OK', 'Niet OK', 'Niet getest'], w: '110px' },
    { key: 'doormelding', label: 'Doormelding', type: 'select', options: ['OK', 'Niet OK', 'Storing komt niet door', 'Niet getest', 'n.v.t.'], w: '120px' },
    { key: 'opmerking', label: 'Opmerking' }], { addLabel: 'Kleppenstation', empty: 'Geen kleppenstations' });
  tableEditor($('#mt'), r.metingen, [{ key: 'omschrijving', label: 'Meting' }, { key: 'waarde', label: 'Gemeten', w: '120px' }, { key: 'eenheid', label: 'Eenheid', w: '90px' }, { key: 'eis', label: 'Eis / referentie', w: '150px' }], { addLabel: 'Meting', move: true });
  const tkEd = tableEditor($('#tk'), r.tekortkomingen, [
    { key: 'categorie', label: 'Cat.', type: 'select', options: () => S().categorieen.map(c => ({ v: c.code, l: c.code + ' — ' + c.naam })), w: '150px' },
    { key: 'omschrijving', label: 'Omschrijving', type: 'textarea' }, { key: 'locatie', label: 'Locatie', w: '140px' },
    { key: 'actie', label: 'Actie / advies', type: 'textarea' }, { key: 'termijn', label: 'Termijn', w: '110px' }, { key: 'hersteld', label: 'Hersteld', type: 'checkbox', w: '60px' }],
    { addLabel: 'Tekortkoming', empty: 'Geen tekortkomingen', newRow: () => ({ id: uid(), categorie: 'T', omschrijving: '', locatie: '', actie: '', termijn: catBy('T').termijn || '', hersteld: false }) });
  tableEditor($('#mat'), r.materialen, [{ key: 'omschrijving', label: 'Omschrijving' }, { key: 'aantal', label: 'Aantal', w: '100px' }], { addLabel: 'Materiaal' });

  const pm = signaturePad($('#sigM'), r.handtekeningMonteur, v => { r.handtekeningMonteur = v; save(); });
  const pk = signaturePad($('#sigK'), r.handtekeningKlant, v => { r.handtekeningKlant = v; save(); });
  $('#clrM').onclick = () => pm.clear(); $('#clrK').onclick = () => pk.clear();
}
function instVelden(pre) {
  return `${field('Systeemtype', pre + 'systeem', S().systeemTypes)}${field('Ontwerpnorm', pre + 'ontwerpnorm')}${field('Gevarenklasse', pre + 'gevarenklasse')}
    ${field('Bouwjaar', pre + 'bouwjaar', 'number')}${field('Aantal sprinklers (ca.)', pre + 'aantalSprinklers', 'number')}${field('Watervoorziening', pre + 'watervoorziening')}
    ${field('Pomp(en)', pre + 'pompen')}${field('Doormelding naar', pre + 'doormelding')}${field('Installatiecertificaat nr.', pre + 'certificaat')}
    ${field('Inspectie-instelling', pre + 'inspectie')}${field('Laatste inspectie', pre + 'laatsteInspectie', 'date')}${field('Beheerder ter plaatse', pre + 'beheerder')}`;
}

/* ================= PDF / AFDRUK ================= */
function viewPrint(id) {
  const r = db.rapporten.find(x => x.id === id);
  if (!r) { location.hash = '#/rapporten'; return; }
  const k = klantById(r.klantId) || {}, o = objById(k, r.objectId) || {}, b = S().bedrijf, rs = S().rapport, inst = r.installatie || {};
  const v = voortgang(r);
  let hn = 0; const H = t => `<h2>${++hn}. ${t}</h2>`;
  const kv = rows => `<div class="kv">${rows.filter(x => x).map(([a, c]) => `<div><b>${esc(a)}</b><span>${esc(c ?? '—') || '—'}</span></div>`).join('')}</div>`;
  const stTxt = { ok: '<span class="s-ok">✓ Goed</span>', afw: '<span class="s-afw">✗ Afwijking</span>', nvt: '<span class="s-nvt">n.v.t.</span>', '': '<span class="s-nvt">—</span>' };
  const comps = S().componenten.filter(c => inst.comp && inst.comp[c.code]).map(c => c.naam).join(', ');
  const ivNaam = c => (S().intervallen.find(i => i.code === c) || {}).naam || c;
  const doc = `
  <div class="dhead">
    <div>${b.logo ? `<img src="${b.logo}">` : `<div style="display:flex;align-items:center;gap:8px;color:var(--primary)">${logoSVG(S().kleur, 40)}<span style="font-size:20pt;font-weight:800">${esc(b.naam)}</span></div>`}
      <div style="margin-top:8px"><h1>${esc(rs.titel)}</h1><div style="color:#555">conform ${esc(rs.norm)}</div></div></div>
    <div class="comp"><b style="color:var(--primary-d);font-size:10pt">${esc(b.naam)}</b><br>${esc(b.adres)}<br>${esc(b.postcode)} ${esc(b.plaats)}<br>T ${esc(b.telefoon)}<br>${esc(b.email)}<br>${esc(b.website)}<br>KvK ${esc(b.kvk)}</div>
  </div>
  ${kv([['Rapportnummer', r.nummer], ['Datum onderhoud', fmtD(r.datum, { day: 'numeric', month: 'long', year: 'numeric' })], ['Onderhoudstype', r.onderhoudsType], ['Status', r.status], ['Monteur', r.monteur], ['Bestede uren', r.uren], ['Referentie klant', r.referentie], ['Volgend onderhoud', r.volgendOnderhoud ? fmtD(r.volgendOnderhoud, { day: 'numeric', month: 'long', year: 'numeric' }) : '']])}
  ${r.conclusie ? `<div class="concl" style="border-color:${conclKleur(r.conclusie)};color:${conclKleur(r.conclusie)}">Conclusie: ${esc(r.conclusie)}</div>` : ''}
  ${H('Opdrachtgever en object')}
  ${kv([['Opdrachtgever', k.naam], ['Klantnummer', k.klantnummer], ['Contactpersoon', k.contact], ['Telefoon', k.telefoon], ['Adres', `${k.adres || ''}, ${k.postcode || ''} ${k.plaats || ''}`], ['E-mail', k.email], ['Object', o.naam], ['Adres object', `${o.adres || ''}, ${o.plaats || ''}`], ['Aanwezig namens klant', r.aanwezig], ['Beheerder ter plaatse', inst.beheerder]])}
  ${H('Installatiegegevens')}
  ${kv([['Systeemtype', inst.systeem], ['Ontwerpnorm', inst.ontwerpnorm], ['Gevarenklasse', inst.gevarenklasse], ['Bouwjaar', inst.bouwjaar], ['Aantal sprinklers', inst.aantalSprinklers], ['Watervoorziening', inst.watervoorziening], ['Pomp(en)', inst.pompen], ['Doormelding', inst.doormelding], ['Installatiecertificaat', inst.certificaat], ['Inspectie-instelling', inst.inspectie], ['Laatste inspectie', inst.laatsteInspectie ? fmtD(inst.laatsteInspectie) : ''], ['Componenten', comps]])}
  <p style="margin:8px 0 0;font-size:9pt;color:#444">${esc(rs.inleiding)}</p>
  ${H('Uitgevoerde controles en werkzaamheden')}
  <p style="margin:0 0 6px;font-size:9pt">Gecontroleerd: ${v.ing} van ${v.tot} punten · Afwijkingen: ${v.afw}</p>
  <table><thead><tr><th style="width:5%">#</th><th>Controlepunt</th><th style="width:7%">Interval</th><th style="width:12%">Resultaat</th><th style="width:28%">Opmerking</th></tr></thead><tbody>
  ${r.checklist.map((s, si) => { const items = s.items.filter(i => rs.toonLegeItems || i.status); return items.length ? `<tr class="sectiontitle"><td colspan="5">${si + 1}. ${esc(s.titel)}</td></tr>` + items.map((i, ii) => `<tr><td>${si + 1}.${ii + 1}</td><td>${esc(i.tekst)}</td><td title="${esc(ivNaam(i.interval))}">${esc(i.interval)}</td><td>${stTxt[i.status || '']}</td><td>${esc(i.opmerking)}</td></tr>`).join('') : ''; }).join('')}
  </tbody></table>
  <p style="font-size:8pt;color:#666;margin:4px 0 0">Intervallen: ${S().intervallen.map(i => `${esc(i.code)} = ${esc(i.naam)}`).join(' · ')}</p>
  ${r.kleppen.length ? `${H('Kleppenstations')}<table><thead><tr><th>Nr.</th><th>Type</th><th>Locatie</th><th>Druk boven</th><th>Druk onder</th><th>Alarm</th><th>Doormelding</th><th>Opmerking</th></tr></thead><tbody>${r.kleppen.map(x => `<tr><td>${esc(x.nr)}</td><td>${esc(x.type)}</td><td>${esc(x.locatie)}</td><td>${esc(x.drukBoven)}</td><td>${esc(x.drukOnder)}</td><td>${esc(x.alarm)}</td><td>${esc(x.doormelding)}</td><td>${esc(x.opmerking)}</td></tr>`).join('')}</tbody></table>` : ''}
  ${r.metingen.some(m => m.waarde) ? `${H('Metingen')}<table><thead><tr><th>Meting</th><th>Gemeten</th><th>Eenheid</th><th>Eis / referentie</th></tr></thead><tbody>${r.metingen.filter(m => m.waarde).map(m => `<tr><td>${esc(m.omschrijving)}</td><td><b>${esc(m.waarde)}</b></td><td>${esc(m.eenheid)}</td><td>${esc(m.eis)}</td></tr>`).join('')}</tbody></table>` : ''}
  ${H('Tekortkomingen en aanbevelingen')}
  ${r.tekortkomingen.length ? `<table><thead><tr><th style="width:12%">Categorie</th><th>Omschrijving</th><th>Locatie</th><th>Actie / advies</th><th>Termijn</th><th>Status</th></tr></thead><tbody>${r.tekortkomingen.map(t => `<tr><td><b style="color:${catBy(t.categorie).kleur}">${esc(catBy(t.categorie).naam)}</b></td><td>${esc(t.omschrijving)}</td><td>${esc(t.locatie)}</td><td>${esc(t.actie)}</td><td>${esc(t.termijn)}</td><td>${t.hersteld ? '<span class="s-ok">Hersteld</span>' : '<span class="s-afw">Open</span>'}</td></tr>`).join('')}</tbody></table>
    <p style="font-size:8pt;color:#666;margin:4px 0 0">${S().categorieen.map(c => `<b>${esc(c.naam)}</b>: ${esc(c.omschrijving)}`).join(' · ')}</p>` : '<p>Er zijn geen tekortkomingen geconstateerd.</p>'}
  ${r.materialen.length ? `${H('Gebruikte materialen / vervangen onderdelen')}<table><thead><tr><th>Omschrijving</th><th style="width:15%">Aantal</th></tr></thead><tbody>${r.materialen.map(m => `<tr><td>${esc(m.omschrijving)}</td><td>${esc(m.aantal)}</td></tr>`).join('')}</tbody></table>` : ''}
  ${H('Conclusie en samenvatting')}
  ${r.conclusie ? `<p><b style="color:${conclKleur(r.conclusie)}">${esc(r.conclusie)}</b></p>` : ''}
  <p style="white-space:pre-wrap">${esc(r.samenvatting) || '—'}</p>
  ${r.opmerkingen ? `<p style="white-space:pre-wrap"><b>Opmerkingen / advies:</b><br>${esc(r.opmerkingen)}</p>` : ''}
  ${H('Ondertekening')}
  <div class="sigs"><div class="box"><b>Namens ${esc(b.naam)}</b><br>${esc(r.monteur)}<br>${r.handtekeningMonteur ? `<img src="${r.handtekeningMonteur}">` : ''}<div style="font-size:8pt;color:#666">Datum: ${fmtD(r.datum)}</div></div>
    <div class="box"><b>Namens opdrachtgever</b><br>${esc(r.naamKlant)}<br>${r.handtekeningKlant ? `<img src="${r.handtekeningKlant}">` : ''}<div style="font-size:8pt;color:#666">Datum: ${fmtD(r.datum)}</div></div></div>
  <div class="foot">${esc(rs.voettekst)}<br>${esc(b.naam)} · ${esc(b.certificering)} · KvK ${esc(b.kvk)} · BTW ${esc(b.btw)} · ${esc(b.iban)}</div>`;
  const naam = `Onderhoudsrapport ${r.nummer} - ${k.naam || ''}`.replace(/[\\/:*?"<>|]/g, '');
  app.innerHTML = `<div class="print-bar"><a class="btn ghost sm" href="#/rapport/${r.id}">← Terug naar rapport</a><span>${esc(naam)}.pdf</span><span class="sp"></span>
    <span style="font-size:12px;opacity:.8">Kies bij "Bestemming" voor <b>Opslaan als PDF</b></span><button class="btn" id="pr">⤓ Opslaan als PDF</button></div><div class="doc">${doc}</div>`;
  $('#pr').onclick = () => { const t = document.title; document.title = naam; window.print(); setTimeout(() => document.title = t, 1000); };
}

/* ================= KLANTEN ================= */
function viewKlanten() {
  app.innerHTML = `<div class="head"><h1>Klanten &amp; objecten</h1><div class="sp"></div><button class="btn" id="nw">+ Nieuwe klant</button></div>
  <div class="toolbar"><input id="z" placeholder="Zoek klant, plaats, contactpersoon…" value="${esc(ui.klantZoek)}"></div><div class="card" style="padding:6px 12px" id="lst"></div>`;
  $('#nw').onclick = () => { const k = { id: uid(), naam: 'Nieuwe klant', contact: '', telefoon: '', email: '', adres: '', postcode: '', plaats: '', klantnummer: 'K-' + (1001 + db.klanten.length), contract: '', notities: '', objecten: [nieuwObject()] }; db.klanten.push(k); save(); location.hash = '#/klant/' + k.id; };
  const draw = () => {
    const z = ui.klantZoek.toLowerCase();
    const rows = db.klanten.filter(k => !z || [k.naam, k.plaats, k.contact, k.klantnummer].join(' ').toLowerCase().includes(z)).sort((a, b) => a.naam.localeCompare(b.naam));
    $('#lst').innerHTML = `<table class="tbl click"><thead><tr><th>Klant</th><th>Plaats</th><th>Contactpersoon</th><th>Objecten</th><th>Laatste onderhoud</th><th>Volgende afspraak</th><th>Open tekortk.</th></tr></thead><tbody>
      ${rows.map(k => { const rap = db.rapporten.filter(r => r.klantId === k.id).sort((a, b) => b.datum.localeCompare(a.datum)); const vol = db.afspraken.filter(a => a.klantId === k.id && a.datum >= todayIso() && a.status !== 'Geannuleerd').sort((a, b) => a.datum.localeCompare(b.datum))[0]; const open = rap.reduce((n, r) => n + r.tekortkomingen.filter(t => !t.hersteld).length, 0);
        return `<tr data-k="${k.id}"><td><b>${esc(k.naam)}</b><div class="hint">${esc(k.klantnummer)}</div></td><td>${esc(k.plaats)}</td><td>${esc(k.contact)}<div class="hint">${esc(k.telefoon)}</div></td><td>${k.objecten.length}</td><td>${rap[0] ? fmtD(rap[0].datum) : '—'}</td><td>${vol ? fmtD(vol.datum) + ' · ' + esc(vol.type) : '—'}</td><td>${open ? `<span class="badge bad">${open}</span>` : '—'}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Geen klanten</td></tr>'}</tbody></table>`;
    $$('[data-k]', app).forEach(el => el.onclick = () => location.hash = '#/klant/' + el.dataset.k);
  };
  $('#z').oninput = e => { ui.klantZoek = e.target.value; draw(); };
  draw();
}
function nieuwObject() { return { id: uid(), naam: 'Nieuw object', adres: '', plaats: '', installatie: { systeem: S().systeemTypes[0], comp: {} }, kleppen: [] }; }
function viewKlant(id) {
  const k = klantById(id);
  if (!k) { location.hash = '#/klanten'; return; }
  const raps = db.rapporten.filter(r => r.klantId === k.id).sort((a, b) => b.datum.localeCompare(a.datum));
  const afs = db.afspraken.filter(a => a.klantId === k.id).sort((a, b) => b.datum.localeCompare(a.datum));
  app.innerHTML = `<div class="head"><a href="#/klanten" class="btn ghost sm">← Klanten</a><h1>${esc(k.naam)}</h1><div class="sp"></div>
    <button class="btn ghost" id="na">+ Afspraak</button><button class="btn ghost" id="nr">+ Rapport</button><button class="btn danger sm" id="del">Klant verwijderen</button></div>
  <div class="card"><h2>Klantgegevens</h2><div class="grid">
    ${field('Bedrijfsnaam', 'naam')}${field('Klantnummer', 'klantnummer')}${field('Contactpersoon', 'contact')}${field('Telefoon', 'telefoon')}${field('E-mail', 'email', 'email')}
    ${field('Adres', 'adres')}${field('Postcode', 'postcode')}${field('Plaats', 'plaats')}${field('Contract / afspraken', 'contract')}
    ${field('Notities (toegang, veiligheid, bijzonderheden)', 'notities', 'textarea', 'wide')}</div></div>
  <div id="objs"></div>
  <button class="btn ghost" id="addobj" style="margin-bottom:18px">+ Object / installatie toevoegen</button>
  <div class="cols"><div class="card"><h2>Afspraken</h2>${afs.map(afspraakRegel).join('') || '<div class="empty">Geen afspraken</div>'}</div>
  <div class="card"><h2>Onderhoudsrapporten</h2>${raps.map(r => `<div class="list-item" style="cursor:pointer" data-r="${r.id}"><div class="grow"><b>${esc(r.nummer)}</b> — ${esc(r.onderhoudsType)}<div class="hint">${fmtD(r.datum)} · ${esc(r.monteur)} · ${esc(objById(k, r.objectId)?.naam || '')}</div></div>${statusBadge(r.status)}</div>`).join('') || '<div class="empty">Geen rapporten</div>'}</div></div>`;
  bind(app, k, p => { if (p === 'naam') $('h1', app).textContent = k.naam; });
  const drawObjs = () => {
    $('#objs').innerHTML = k.objecten.map((o, i) => `<div class="card" data-o="${i}"><h2>Object ${i + 1}: ${esc(o.naam)}<span class="sp"></span><button class="btn danger sm" data-odel>Object verwijderen</button></h2>
      <div class="grid">${field('Objectnaam', 'naam')}${field('Adres', 'adres')}${field('Plaats', 'plaats')}${instVelden('installatie.')}</div>
      <div style="margin:12px 0"><b class="hint">Aanwezige componenten (bepalen welke checklistpunten in een nieuw rapport komen)</b><div class="btn-row" style="margin-top:6px">${S().componenten.map(c => `<label class="chk"><input type="checkbox" data-f="installatie.comp.${c.code}">${esc(c.naam)}</label>`).join('')}</div></div>
      <h3>Kleppenstations</h3><div class="kl"></div></div>`).join('');
    $$('[data-o]', app).forEach(el => {
      const o = k.objecten[+el.dataset.o];
      bind(el, o, p => { if (p === 'naam') $('h2', el).firstChild.textContent = `Object ${+el.dataset.o + 1}: ${o.naam}`; });
      tableEditor($('.kl', el), o.kleppen, [{ key: 'nr', label: 'Nr.', w: '70px' }, { key: 'type', label: 'Type klep' }, { key: 'locatie', label: 'Locatie' }, { key: 'sprinklers', label: 'Aantal sprinklers', type: 'number', w: '130px' }], { addLabel: 'Kleppenstation', newRow: () => ({ id: uid(), nr: 'K' + (o.kleppen.length + 1) }) });
      $('[data-odel]', el).onclick = () => { if (!confirmDel('Object "' + o.naam + '" verwijderen?')) return; k.objecten.splice(+el.dataset.o, 1); save(); drawObjs(); };
    });
  };
  drawObjs();
  $('#addobj').onclick = () => { k.objecten.push(nieuwObject()); save(); drawObjs(); };
  $('#na').onclick = () => { afspraakModal(); const s = $('[data-x=klantId]'); s.value = k.id; s.dispatchEvent(new Event('change')); };
  $('#nr').onclick = () => nieuwRapportModal({ klantId: k.id, objectId: k.objecten[0]?.id });
  $('#del').onclick = () => { if (!confirmDel(`Klant "${k.naam}" verwijderen? Afspraken (${afs.length}) en rapporten (${raps.length}) van deze klant worden ook verwijderd.`)) return; db.klanten.splice(db.klanten.indexOf(k), 1); db.afspraken = db.afspraken.filter(a => a.klantId !== k.id); db.rapporten = db.rapporten.filter(r => r.klantId !== k.id); save(); location.hash = '#/klanten'; };
  $$('[data-r]', app).forEach(el => el.onclick = () => location.hash = '#/rapport/' + el.dataset.r);
  $$('[data-a]', app).forEach(el => el.onclick = () => afspraakModal(el.dataset.a));
}

/* ================= INSTELLINGEN ================= */
function viewInstellingen() {
  const tabs = [['bedrijf', 'Bedrijf & huisstijl'], ['rapport', 'Rapport'], ['sjabloon', 'Checklist-sjabloon (TB 80)'], ['lijsten', 'Keuzelijsten'], ['planning', 'Planning & monteurs'], ['data', 'Gegevens & back-up']];
  app.innerHTML = `<div class="head"><h1>Instellingen</h1></div>
  <div class="tabs">${tabs.map(([k, l]) => `<button data-t="${k}" class="${ui.instTab === k ? 'on' : ''}">${l}</button>`).join('')}</div><div id="tab"></div>`;
  $$('.tabs button', app).forEach(b => b.onclick = () => { ui.instTab = b.dataset.t; viewInstellingen(); });
  const t = $('#tab'), s = S();
  if (ui.instTab === 'bedrijf') {
    t.innerHTML = `<div class="card"><h2>Bedrijfsgegevens</h2><div class="grid">
      ${field('Bedrijfsnaam', 'bedrijf.naam')}${field('Slogan / ondertitel', 'bedrijf.slogan')}${field('Adres', 'bedrijf.adres')}${field('Postcode', 'bedrijf.postcode')}${field('Plaats', 'bedrijf.plaats')}
      ${field('Telefoon', 'bedrijf.telefoon')}${field('E-mail', 'bedrijf.email')}${field('Website', 'bedrijf.website')}${field('KvK-nummer', 'bedrijf.kvk')}${field('BTW-nummer', 'bedrijf.btw')}${field('IBAN', 'bedrijf.iban')}
      ${field('Certificering (vermeld op rapport)', 'bedrijf.certificering', 'text', 'wide')}</div></div>
      <div class="card"><h2>Huisstijl</h2><div class="grid">
        <label class="f">Huisstijlkleur<div class="btn-row"><input type="color" data-f="kleur"><button class="btn sm ghost" id="rk">Standaard donkerrood</button></div></label>
        <label class="f">Logo (PNG/JPG/SVG, wordt op rapporten en in menu getoond)<input type="file" accept="image/*" id="logo"></label>
        <div>${s.bedrijf.logo ? `<img src="${s.bedrijf.logo}" style="max-height:60px;border:1px solid var(--line);border-radius:6px;padding:4px"><br><button class="btn sm danger" id="dl" style="margin-top:6px">Logo verwijderen</button>` : '<span class="hint">Geen logo — er wordt een standaard beeldmerk gebruikt.</span>'}</div>
      </div></div>`;
    bind(t, s, p => { applyTheme(); });
    $('#rk').onclick = () => { s.kleur = '#8b1a1a'; save(); applyTheme(); viewInstellingen(); };
    $('#logo').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { s.bedrijf.logo = rd.result; save(); applyTheme(); viewInstellingen(); }; rd.readAsDataURL(f); };
    if ($('#dl')) $('#dl').onclick = () => { s.bedrijf.logo = ''; save(); applyTheme(); viewInstellingen(); };
  }
  if (ui.instTab === 'rapport') {
    t.innerHTML = `<div class="card"><h2>Rapportinstellingen</h2><div class="grid g2">
      ${field('Titel rapport', 'rapport.titel')}${field('Voorvoegsel rapportnummer (bijv. OR → OR-2026-001)', 'rapport.prefix')}
      ${field('Normreferentie', 'rapport.norm', 'text', 'wide')}
      ${field('Inleidende tekst (onder installatiegegevens)', 'rapport.inleiding', 'textarea', 'wide')}
      ${field('Voettekst / disclaimer', 'rapport.voettekst', 'textarea', 'wide')}
      <label class="chk wide"><input type="checkbox" data-f="rapport.toonLegeItems"> Ook niet-ingevulde controlepunten in de PDF tonen</label></div></div>
      <div class="card"><h2>Standaard metingen (voor nieuwe rapporten)</h2><div id="sm"></div></div>`;
    bind(t, s);
    tableEditor($('#sm'), s.standaardMetingen, [{ key: 'omschrijving', label: 'Meting' }, { key: 'eenheid', label: 'Eenheid', w: '110px' }, { key: 'eis', label: 'Eis / referentie', w: '200px' }], { move: true, addLabel: 'Meting' });
  }
  if (ui.instTab === 'sjabloon') {
    const ints = s.intervallen.map(i => ({ v: i.code, l: i.code + ' — ' + i.naam }));
    const comps = [{ v: '', l: 'Altijd' }, ...s.componenten.map(c => ({ v: c.code, l: 'Alleen bij: ' + c.naam }))];
    const draw = () => {
      t.innerHTML = `<div class="notice">Dit sjabloon is het onderhoudsprogramma waaruit elke nieuwe checklist wordt opgebouwd. Het is opgezet volgens de opbouw van <b>TB 80-2025</b> (CCV) en de onderhoudsfrequenties van NEN-EN 12845, inclusief de in 2025 toegevoegde onderdelen (schuim, watermist, blusmonitoren en conditiegebonden onderhoud). Controleer en vul het aan met de exacte formuleringen uit jullie TB 80-2025 exemplaar / modelonderhoudsrapport — alles is aanpasbaar. Wijzigingen gelden voor <i>nieuwe</i> rapporten.</div>
      <div class="btn-row" style="margin-bottom:14px"><button class="btn ghost" id="sadd">+ Sectie toevoegen</button><button class="btn danger sm" id="sreset">Standaardsjabloon herstellen</button></div>
      ${s.sjabloon ? '' : ''}${db.sjabloon.map((sec, i) => `<div class="card" data-sec="${i}"><h2><input value="${esc(sec.titel)}" data-titel style="font-weight:700;color:var(--primary-d)"><span class="sp"></span><button class="ic" data-up>↑</button><button class="ic" data-down>↓</button><button class="btn danger sm" data-del>Sectie verwijderen</button></h2><div class="items"></div></div>`).join('')}`;
      $$('[data-sec]', t).forEach(el => {
        const i = +el.dataset.sec, sec = db.sjabloon[i];
        tableEditor($('.items', el), sec.items, [{ key: 'tekst', label: 'Controlepunt', type: 'textarea' }, { key: 'interval', label: 'Interval', type: 'select', options: ints, w: '180px' }, { key: 'comp', label: 'Toepassing', type: 'select', options: comps, w: '220px' }], { move: true, addLabel: 'Controlepunt', newRow: () => ({ id: uid(), tekst: '', interval: 'K', comp: '' }) });
        $('[data-titel]', el).oninput = e => { sec.titel = e.target.value; save(); };
        $('[data-del]', el).onclick = () => { if (confirmDel('Sectie "' + sec.titel + '" uit het sjabloon verwijderen?')) { db.sjabloon.splice(i, 1); save(); draw(); } };
        $('[data-up]', el).onclick = () => { if (i > 0) { [db.sjabloon[i - 1], db.sjabloon[i]] = [db.sjabloon[i], db.sjabloon[i - 1]]; save(); draw(); } };
        $('[data-down]', el).onclick = () => { if (i < db.sjabloon.length - 1) { [db.sjabloon[i + 1], db.sjabloon[i]] = [db.sjabloon[i], db.sjabloon[i + 1]]; save(); draw(); } };
      });
      $('#sadd').onclick = () => { db.sjabloon.push({ id: uid(), titel: 'Nieuwe sectie', items: [] }); save(); draw(); };
      $('#sreset').onclick = () => { if (confirm('Het sjabloon terugzetten naar de standaard? Eigen wijzigingen in het sjabloon gaan verloren (bestaande rapporten blijven ongewijzigd).')) { db.sjabloon = standaardSjabloon(); save(); draw(); } };
    };
    draw();
  }
  if (ui.instTab === 'lijsten') {
    t.innerHTML = `<div class="cols"><div>
      <div class="card"><h2>Onderhoudstypen</h2><p class="hint">Per type de intervalcodes (kommagescheiden) die in de checklist worden opgenomen.</p><div id="ot"></div></div>
      <div class="card"><h2>Intervallen</h2><div id="iv"></div></div>
      <div class="card"><h2>Componenten</h2><p class="hint">Gebruik de code in het sjabloon (kolom Toepassing).</p><div id="cp"></div></div></div><div>
      <div class="card"><h2>Categorieën tekortkomingen</h2><div id="ct"></div></div>
      <div class="card"><h2>Conclusies</h2><div id="cc"></div></div>
      <div class="card"><h2>Systeemtypes</h2><div id="sy"></div></div></div></div>`;
    tableEditor($('#ot'), s.onderhoudsTypen, [{ key: 'naam', label: 'Naam' }, { key: 'intervallen', label: 'Intervallen', w: '200px', ph: 'A,K,H,J' }], { move: true, addLabel: 'Onderhoudstype' });
    tableEditor($('#iv'), s.intervallen, [{ key: 'code', label: 'Code', w: '80px' }, { key: 'naam', label: 'Omschrijving' }], { move: true, addLabel: 'Interval' });
    tableEditor($('#cp'), s.componenten, [{ key: 'code', label: 'Code', w: '110px' }, { key: 'naam', label: 'Naam' }], { move: true, addLabel: 'Component' });
    tableEditor($('#ct'), s.categorieen, [{ key: 'code', label: 'Code', w: '60px' }, { key: 'naam', label: 'Naam', w: '130px' }, { key: 'omschrijving', label: 'Omschrijving', type: 'textarea' }, { key: 'termijn', label: 'Std. termijn', w: '100px' }, { key: 'kleur', label: 'Kleur', type: 'color', w: '60px' }], { move: true, addLabel: 'Categorie' });
    tableEditor($('#cc'), s.conclusies, [{ key: 'naam', label: 'Conclusie', type: 'textarea' }, { key: 'kleur', label: 'Kleur', type: 'color', w: '60px' }], { move: true, addLabel: 'Conclusie' });
    const sy = s.systeemTypes.map(n => ({ naam: n }));
    tableEditor($('#sy'), sy, [{ key: 'naam', label: 'Systeemtype' }], { move: true, addLabel: 'Systeemtype', onChange: () => { s.systeemTypes = sy.map(x => x.naam).filter(Boolean); save(); } });
  }
  if (ui.instTab === 'planning') {
    t.innerHTML = `<div class="cols"><div><div class="card"><h2>Monteurs</h2><div id="mo"></div></div><div class="card"><h2>Afspraakstatussen</h2><div id="as"></div></div></div>
      <div class="card"><h2>Soorten afspraken</h2><p class="hint">Tip: gebruik dezelfde naam als een onderhoudstype, dan wordt bij "rapport maken" automatisch de juiste checklist gekozen.</p><div id="at"></div></div></div>`;
    tableEditor($('#mo'), s.monteurs, [{ key: 'naam', label: 'Naam' }, { key: 'telefoon', label: 'Telefoon', w: '140px' }], { move: true, addLabel: 'Monteur' });
    tableEditor($('#at'), s.afspraakTypes, [{ key: 'naam', label: 'Naam' }, { key: 'kleur', label: 'Kleur', type: 'color', w: '60px' }], { move: true, addLabel: 'Soort afspraak' });
    const st = s.afspraakStatussen.map(n => ({ naam: n }));
    tableEditor($('#as'), st, [{ key: 'naam', label: 'Status' }], { move: true, addLabel: 'Status', onChange: () => { s.afspraakStatussen = st.map(x => x.naam).filter(Boolean); save(); } });
  }
  if (ui.instTab === 'data') {
    t.innerHTML = `<div class="card"><h2>Gegevens</h2>
      <p>Opslag: ${useServer ? '<b>lokaal bestand</b> <code>data/sprinklertechniek.json</code> (met automatische dagelijkse back-up in <code>data/backups</code>)' : '<b>browseropslag</b> (start <code>server.py</code> voor opslag in een bestand)'}.</p>
      <p class="hint">${db.klanten.length} klanten · ${db.afspraken.length} afspraken · ${db.rapporten.length} rapporten</p>
      <div class="btn-row"><button class="btn" id="exp">⤓ Back-up downloaden (JSON)</button><label class="btn ghost">⤒ Back-up terugzetten<input type="file" accept=".json" id="imp" hidden></label></div></div>
      <div class="card"><h2>Opnieuw beginnen</h2><p class="hint">Gebruik dit om de voorbeelden te verwijderen zodra je met echte gegevens gaat werken.</p>
      <div class="btn-row"><button class="btn danger" id="leeg">Voorbeelden verwijderen (instellingen behouden)</button><button class="btn danger" id="vb">Voorbeeldgegevens opnieuw laden</button></div></div>`;
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' })); a.download = `sprinklertechniek-backup-${todayIso()}.json`; a.click(); };
    $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const d = JSON.parse(rd.result); if (!d.instellingen) throw 0; if (!confirm('Alle huidige gegevens vervangen door deze back-up?')) return; db = d; migrate(); save(true); applyTheme(); toast('Back-up teruggezet'); viewInstellingen(); } catch { alert('Dit is geen geldig back-upbestand.'); } }; rd.readAsText(f); };
    $('#leeg').onclick = () => { if (confirm('Alle klanten, afspraken en rapporten verwijderen? Instellingen en sjabloon blijven behouden.')) { db.klanten = []; db.afspraken = []; db.rapporten = []; save(true); viewInstellingen(); } };
    $('#vb').onclick = () => { if (confirm('Alle gegevens én instellingen vervangen door de voorbeeldgegevens?')) { db = voorbeeldData(); save(true); applyTheme(); viewInstellingen(); } };
  }
}

/* ---------------- start ---------------- */
load().then(() => { applyTheme(); if (!location.hash) location.hash = '#/dashboard'; else render(); });
