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
  else { if ((db.versie || 1) < 2) migreerNaarV2(); if ((db.versie || 1) < 3) migreerNaarV3(); if ((db.versie || 1) < 4) migreerNaarV4(); }
  migrate();
}
/* Oude opzet (kwartaal/halfjaar) → TB 80-2025 opzet */
function migreerNaarV2() {
  const voorbeeldNamen = VOORBEELD_NAMEN;
  const oud = db;
  if (oud.klanten.every(k => voorbeeldNamen.includes(k.naam))) { db = voorbeeldData(); db.instellingen.bedrijf = Object.assign(db.instellingen.bedrijf, oud.instellingen.bedrijf || {}); db.instellingen.kleur = oud.instellingen.kleur || db.instellingen.kleur; save(true); return; }
  db = { versie: 2, instellingen: standaardInstellingen(), sjabloon: standaardSjabloon(), matrixTaken: standaardMatrixTaken(), klanten: oud.klanten, afspraken: oud.afspraken, rapporten: [], archiefV1: oud.rapporten };
  Object.assign(db.instellingen.bedrijf, oud.instellingen.bedrijf || {}); db.instellingen.kleur = oud.instellingen.kleur || db.instellingen.kleur;
  if (oud.instellingen.monteurs) db.instellingen.monteurs = oud.instellingen.monteurs;
  db.klanten.forEach(k => k.objecten.forEach(o => {
    (o.kleppen || []).forEach(x => { const t = (x.type || '').toLowerCase(); x.soort = x.soort || (t.includes('droog') || t.includes('droge') ? 'droog' : t.includes('pre') ? 'preaction' : t.includes('deluge') ? 'deluge' : 'nat'); });
    o.beheerder = o.beheerder || { naam: (o.installatie || {}).beheerder || '' }; o.matrix = o.matrix || []; o.beschikbaarheid = o.beschikbaarheid || [];
  }));
  setTimeout(() => alert('De app is bijgewerkt naar TB 80-2025. Je klanten en afspraken zijn behouden; oude rapporten (oude opzet) staan als archief in de back-up.'), 300);
}
const VOORBEELD_NAMEN = ['LogiTrans Benelux B.V.', 'Hotel De Wolken B.V.', 'Koelhuis Noord B.V.', 'Vastgoed Centrum Parkeren B.V.', 'Kunststofverwerking Twente B.V.'];
/* v2 (componenten als vinkjes + kleppenstations) → v3 (componenten per stuk met referentie en locatie) */
function migreerNaarV3() {
  const oud = db;
  if (oud.klanten.every(k => VOORBEELD_NAMEN.includes(k.naam)) && !oud.rapporten.some(r => r.status === 'Definitief' && !VOORBEELD_NAMEN.includes((oud.klanten.find(k => k.id === r.klantId) || {}).naam))) {
    db = voorbeeldData(); Object.assign(db.instellingen.bedrijf, oud.instellingen.bedrijf || {}); db.instellingen.kleur = oud.instellingen.kleur || db.instellingen.kleur;
    ['monteurs', 'onderhoudsTypen', 'rapport', 'afspraakTypen', 'systeemTypes'].forEach(k => { if (oud.instellingen[k]) db.instellingen[k] = oud.instellingen[k]; });
    save(true); return;
  }
  db.sjabloon = standaardSjabloon(); db.matrixTaken = standaardMatrixTaken();
  const kl = { nat: 'b39', droog: 'b40', preaction: 'b41', deluge: 'b42' };
  db.klanten.forEach(k => k.objecten.forEach(o => {
    const l = []; const comp = (o.installatie && o.installatie.comp) || {};
    STANDAARD_EENHEDEN.forEach(b => l.push(nieuweEenheid(db, l, b)));
    db.sjabloon.filter(s => s.soort === 'component' && !STANDAARD_EENHEDEN.includes(s.id) && !Object.values(kl).includes(s.id))
      .forEach(s => { if (compCodes(s.comp).some(c => comp[c])) l.push(nieuweEenheid(db, l, s.id)); });
    (o.kleppen || []).forEach(x => l.push(nieuweEenheid(db, l, kl[x.soort] || 'b39', x.locatie, { ref: x.nr ? bladKort(db, kl[x.soort] || 'b39') + ' ' + x.nr : undefined, type: x.type || '', sprinklers: x.sprinklers || '' })));
    l.forEach(e => { if (!e.ref) e.ref = bladKort(db, e.blad); });
    o.eenheden = sorteerEenheden(db, l); delete o.kleppen; if (o.installatie) delete o.installatie.comp;
    if (!o.matrix || !o.matrix.length) o.matrix = bouwMatrix(db, o.eenheden);
  }));
  db.rapporten.forEach(r => { if (!r.eenheden) { const o = db.klanten.flatMap(k => k.objecten).find(x => x.id === r.objectId); r.eenheden = o ? clone(o.eenheden) : []; } });
  db.versie = 3; save(true);
}
/* v3 → v4: onderhoudstypen per component, maateenheden (kenmerk) bij metingen */
function migreerNaarV4() {
  const I = db.instellingen, def = standaardInstellingen();
  I.onderhoudsTypen.forEach(t => { if (!t.modus) t.modus = 'zonder'; if (!t.bladen) t.bladen = []; });
  standaardOnderhoudsTypen().forEach(t => { if (!I.onderhoudsTypen.some(x => x.naam === t.naam)) I.onderhoudsTypen.splice(Math.max(0, I.onderhoudsTypen.length - 1), 0, t); });
  I.afspraakTypes = I.afspraakTypes || [];
  def.afspraakTypes.forEach(t => { if (!I.afspraakTypes.some(x => x.naam === t.naam)) I.afspraakTypes.push(t); });
  zetKenmerken(db.sjabloon);
  const km = {}; db.sjabloon.forEach(sec => sec.items.forEach(i => km[i.id] = i.kenmerk || ''));
  db.rapporten.forEach(r => (r.checklist || []).forEach(sec => sec.items.forEach(i => { if (i.kenmerk === undefined) i.kenmerk = km[i.bron] || ''; })));
  db.versie = 4; save(true);
}
function migrate() {
  const def = standaardInstellingen();
  for (const k in def) if (db.instellingen[k] === undefined) db.instellingen[k] = def[k];
  for (const k in def.bedrijf) if (db.instellingen.bedrijf[k] === undefined) db.instellingen.bedrijf[k] = def.bedrijf[k];
  for (const k in def.rapport) if (db.instellingen.rapport[k] === undefined) db.instellingen.rapport[k] = def.rapport[k];
  db.sjabloon = db.sjabloon || standaardSjabloon();
  db.matrixTaken = db.matrixTaken || standaardMatrixTaken();
  db.klanten.forEach(k => (k.objecten || []).forEach(o => { o.eenheden = o.eenheden || []; zorgLogboek(db, k, o); }));
  (db.rapporten || []).forEach(r => { r.eenheden = r.eenheden || []; });
  db.versie = DATA_VERSIE;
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
function toast(t) { const d = document.createElement('div'); d.className = 'no-print'; d.textContent = t; Object.assign(d.style, { position: 'fixed', bottom: '20px', right: '20px', background: '#222', color: '#fff', padding: '10px 16px', borderRadius: '8px', zIndex: 99 }); document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }

/* Generieke bewerkbare tabel */
function tableEditor(el, rows, cols, o = {}) {
  const cell = (c, v) => {
    const ty = c.type || 'text';
    if (ty === 'ro') return `<span class="ro">${esc(v)}</span>`;
    if (ty === 'select') { const ops = typeof c.options === 'function' ? c.options() : c.options; return `<select data-k="${c.key}">${opt(ops, v, '—')}</select>`; }
    if (ty === 'checkbox') return `<input type="checkbox" data-k="${c.key}"${v ? ' checked' : ''}>`;
    if (ty === 'textarea') return `<textarea data-k="${c.key}" rows="1">${esc(v)}</textarea>`;
    if (ty === 'color') return `<input type="color" data-k="${c.key}" value="${esc(v || '#8b1a1a')}">`;
    return `<input type="${ty}" data-k="${c.key}" value="${esc(v)}" placeholder="${esc(c.ph || '')}">`;
  };
  const draw = () => {
    el.innerHTML = `<table class="tbl edit"><thead><tr>${cols.map(c => `<th${c.w ? ` style="width:${c.w}"` : ''}>${c.label}</th>`).join('')}<th class="act"></th></tr></thead><tbody>${rows.length ? rows.map((r, i) => `<tr data-i="${i}" class="${o.rowClass ? o.rowClass(r) : ''}">${cols.map(c => `<td>${cell(c, r[c.key])}</td>`).join('')}<td class="act">${o.move ? `<button class="ic" data-up title="Omhoog">↑</button><button class="ic" data-down title="Omlaag">↓</button>` : ''}${o.fixed ? '' : '<button class="ic" data-del title="Verwijderen">✕</button>'}</td></tr>`).join('') : `<tr><td colspan="${cols.length + 1}" class="empty">${o.empty || 'Nog geen regels'}</td></tr>`}</tbody></table>
    <div class="btn-row" style="margin-top:8px">${o.fixed ? '' : `<button class="btn sm ghost" data-add>+ ${o.addLabel || 'Regel toevoegen'}</button>`}${o.extraButtons || ''}</div>`;
  };
  const upd = e => {
    const t = e.target, k = t.dataset.k; if (!k) return;
    const i = +t.closest('tr').dataset.i;
    rows[i][k] = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (t.value === '' ? '' : Number(t.value)) : t.value; save();
    if (o.onChange && o.onChange(rows[i], k) === true && e.type === 'change') draw();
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
  document.body.classList.toggle('printmode', view === 'print' || view === 'logboekprint');
  $$('nav a').forEach(a => a.classList.toggle('active', a.dataset.nav === view || (view === 'rapport' && a.dataset.nav === 'rapporten') || ((view === 'klant' || view === 'logboek') && a.dataset.nav === 'klanten')));
  window.scrollTo(0, 0);
  ({ dashboard: viewDashboard, planning: viewPlanning, rapporten: viewRapporten, rapport: viewRapport, klanten: viewKlanten, klant: viewKlant, instellingen: viewInstellingen, print: viewPrint, logboek: viewLogboek, logboekprint: viewLogboekPrint }[view] || viewDashboard)(id);
}

/* ================= OVERZICHT ================= */
function viewDashboard() {
  const t = todayIso(), week = iso(addDays(new Date(), 7));
  const komend = db.afspraken.filter(a => a.datum >= t && a.status !== 'Geannuleerd').sort((a, b) => (a.datum + a.start).localeCompare(b.datum + b.start));
  const dezeWeek = komend.filter(a => a.datum <= week);
  const concept = db.rapporten.filter(r => r.status !== 'Definitief');
  const open = [];
  db.rapporten.forEach(r => (r.gebreken || []).forEach(tk => { if (!tk.hersteld) open.push({ r, tk }); }));
  const order = { N: 0, W: 1 };
  open.sort((a, b) => (order[a.tk.categorie] ?? 9) - (order[b.tk.categorie] ?? 9));
  const zonderRapport = db.afspraken.filter(a => a.datum <= t && !a.rapportId && a.status !== 'Geannuleerd' && !/offerte/i.test(a.type));
  app.innerHTML = `
  <div class="head"><div><h1>Goedendag 👋</h1><div class="sub">${fmtDL(t)} — ${esc(S().bedrijf.naam)}</div></div><div class="sp"></div>
    <button class="btn ghost" id="nw-r">+ Onderhoudsrapport</button><button class="btn" id="nw-a">+ Nieuwe afspraak</button></div>
  <div class="stats">
    <div class="stat"><b>${dezeWeek.length}</b><span>Afspraken komende 7 dagen</span></div>
    <div class="stat"><b>${concept.length}</b><span>Rapporten in concept</span></div>
    <div class="stat" style="border-left-color:var(--bad)"><b>${open.filter(o => o.tk.categorie === 'N').length} / ${open.length}</b><span>Gebreken: kan niet wachten / totaal open</span></div>
    <div class="stat"><b>${db.klanten.length}</b><span>Klanten (${db.klanten.reduce((n, k) => n + k.objecten.length, 0)} objecten)</span></div>
  </div>
  <div class="cols">
    <div class="card"><h2>Komende afspraken<span class="sp"></span><a href="#/planning" class="btn sm ghost">Planning</a></h2>
      ${komend.slice(0, 8).map(afspraakRegel).join('') || '<div class="empty">Geen komende afspraken</div>'}</div>
    <div>
      ${vervalKaart()}
      <div class="card"><h2>Openstaande gebreken</h2>
        ${open.length ? `<table class="tbl click"><thead><tr><th>Categorie</th><th>Omschrijving</th><th>Klant</th><th>Termijn</th></tr></thead><tbody>${open.slice(0, 10).map(({ r, tk }) => `<tr data-r="${r.id}"><td><span class="badge" style="background:${catBy(tk.categorie).kleur};color:#fff">${esc(catBy(tk.categorie).kort || catBy(tk.categorie).naam)}</span></td><td>${esc(tk.omschrijving)}</td><td>${esc(klantById(r.klantId)?.naam)}</td><td>${esc(tk.termijn)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Geen openstaande gebreken 🎉</div>'}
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
  $$('[data-k]', app).forEach(el => el.onclick = () => location.hash = '#/klant/' + el.dataset.k);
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
    const typeNaam = S().onderhoudsTypen.find(t => t.naam === doel.type) ? doel.type : (S().onderhoudsTypen[0]?.naam || '');
    m.close(); nieuwRapportModal({ klantId: doel.klantId, objectId: doel.objectId, afspraakId: doel.id, type: typeNaam, datum: doel.datum, monteur: doel.monteur });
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
    ${rows.map(r => { const k = klantById(r.klantId), v = voortgang(r), open = (r.gebreken || []).filter(t => !t.hersteld).length; return `<tr data-r="${r.id}"><td><b>${esc(r.nummer)}</b></td><td>${fmtD(r.datum)}</td><td><b>${esc(k?.naam || '—')}</b><div class="hint">${esc(objById(k, r.objectId)?.naam || '')}</div></td><td>${esc(r.onderhoudsType)}</td><td>${esc(r.monteur)}</td><td style="min-width:110px">${v.ing}/${v.tot}${v.afw ? ` · <span style="color:var(--bad)">${v.afw} afw.</span>` : ''}<div class="progress"><div style="width:${v.pct}%"></div></div></td><td>${r.conclusie ? `<span class="badge" style="background:${conclKleur(r.conclusie)};color:#fff" title="${esc(r.conclusie)}">${esc(r.conclusie.split(/[,;—]/)[0].slice(0, 40))}</span>` : '—'}${open ? `<div class="hint">${open} open gebrek(en)</div>` : ''}</td><td>${statusBadge(r.status)}</td><td class="act"><a class="btn sm ghost" href="#/print/${r.id}" onclick="event.stopPropagation()">PDF</a></td></tr>`; }).join('') || '<tr><td colspan="9" class="empty">Geen rapporten gevonden</td></tr>'}</tbody></table>`;
    $$('[data-r]', app).forEach(el => el.onclick = () => location.hash = '#/rapport/' + el.dataset.r);
  };
  draw();
}

function nieuwRapportModal(vooraf = {}) {
  const v = { klantId: vooraf.klantId || '', objectId: vooraf.objectId || '', type: vooraf.type || S().onderhoudsTypen[0]?.naam || '', datum: vooraf.datum || todayIso(), monteur: vooraf.monteur || S().monteurs[0]?.naam || '', afspraakId: vooraf.afspraakId || '' };
  let gekozen = new Set();
  const m = modal('Nieuw onderhoudsrapport', `<div class="grid g2">
    <label class="f">Klant<select data-x="klantId">${opt(db.klanten.map(k => ({ v: k.id, l: k.naam })), v.klantId, '— kies klant —')}</select></label>
    <label class="f">Object<select data-x="objectId"></select></label>
    <label class="f">Onderhoudstype <span class="hint">(bepaalt welke bladen en punten)</span><select data-x="type">${opt(S().onderhoudsTypen.map(t => t.naam), v.type)}</select></label>
    <label class="f">Datum<input type="date" data-x="datum" value="${v.datum}"></label>
    <label class="f">Monteur<select data-x="monteur">${opt(S().monteurs.map(t => t.naam), v.monteur, '—')}</select></label>
    <label class="f">Koppelen aan afspraak<select data-x="afspraakId"></select></label></div>
    <h3 style="margin:14px 0 4px">Wat ga je doen? <span class="hint">— vink de componenten aan die je in dit rapport onderhoudt</span></h3>
    <div class="btn-row" style="margin-bottom:6px"><button class="btn sm ghost" data-alle>Alles</button><button class="btn sm ghost" data-geen>Niets</button><span class="hint" id="kz"></span></div>
    <div id="kp" class="kiesgrid"></div>
    <p class="hint">Alleen de aangevinkte componenten krijgen een registratieblad (Deel C) en matrixregels (Deel B). Installatiebrede bladen (zoals de (twee)wekelijkse test) volgen het onderhoudstype.</p>`,
    `<span class="sp"></span><button class="btn ghost" data-c>Annuleren</button><button class="btn" id="ok">Rapport aanmaken</button>`);
  const el = m.el;
  const obj = () => objById(klantById(v.klantId), v.objectId);
  const typ = () => S().onderhoudsTypen.find(t => t.naam === v.type);
  const tekenKP = () => {
    const o = obj(); const E = (o && o.eenheden) || [];
    const groepen = {}; E.forEach(e => { const b = bladVan(db, e.blad) || {}; const g = b.groep || 'Overig'; (groepen[g] = groepen[g] || []).push(e); });
    $('#kp', el).innerHTML = E.length ? Object.entries(groepen).map(([g, es]) => `<div><b class="hint">${esc(g)}</b>${es.map(e => `<label class="chk"><input type="checkbox" data-e="${e.id}"${gekozen.has(e.id) ? ' checked' : ''}> ${esc(e.ref || bladKort(db, e.blad))}${e.locatie ? ` <span class="hint">· ${esc(e.locatie)}</span>` : ''}</label>`).join('')}</div>`).join('') : '<div class="empty">Dit object heeft nog geen componenten (Klanten › object › Componenten).</div>';
    $('#kz', el).textContent = `${gekozen.size} van ${E.length} component(en) gekozen`;
  };
  const kies = () => { const o = obj(); gekozen = new Set(((o && o.eenheden) || []).filter(e => bladInType(typ(), e.blad)).map(e => e.id)); tekenKP(); };
  const fill = () => {
    const k = klantById(v.klantId);
    if (k && !k.objecten.find(o => o.id === v.objectId)) v.objectId = k.objecten[0]?.id || '';
    $('[data-x=objectId]', el).innerHTML = opt((k?.objecten || []).map(o => ({ v: o.id, l: o.naam })), v.objectId);
    const afs = db.afspraken.filter(a => a.klantId === v.klantId && (!a.rapportId || a.id === v.afspraakId));
    $('[data-x=afspraakId]', el).innerHTML = opt(afs.map(a => ({ v: a.id, l: `${fmtD(a.datum)} — ${a.type}` })), v.afspraakId, '— geen —');
    kies();
  };
  $$('[data-x]', el).forEach(i => {
    i.value = v[i.dataset.x];
    i.onchange = () => {
      v[i.dataset.x] = i.value;
      if (i.dataset.x === 'klantId') fill();
      if (i.dataset.x === 'objectId' || i.dataset.x === 'type') kies();
      if (i.dataset.x === 'afspraakId' && i.value) {
        const a = db.afspraken.find(x => x.id === i.value); v.datum = a.datum; v.monteur = a.monteur;
        $('[data-x=datum]', el).value = a.datum; $('[data-x=monteur]', el).value = a.monteur;
        if (S().onderhoudsTypen.find(t => t.naam === a.type)) { v.type = a.type; $('[data-x=type]', el).value = a.type; kies(); }
      }
    };
  });
  $('#kp', el).onchange = e => { const id = e.target.dataset.e; if (!id) return; if (e.target.checked) gekozen.add(id); else gekozen.delete(id); tekenKP(); };
  $('[data-alle]', el).onclick = () => { gekozen = new Set(((obj() && obj().eenheden) || []).map(e => e.id)); tekenKP(); };
  $('[data-geen]', el).onclick = () => { gekozen = new Set(); tekenKP(); };
  fill();
  $('[data-c]', el).onclick = m.close;
  $('#ok', el).onclick = () => {
    if (!v.klantId) return alert('Kies een klant.');
    const r = maakRapport(db, { ...v, eenheidIds: [...gekozen] }); db.rapporten.push(r);
    if (v.afspraakId) db.afspraken.find(a => a.id === v.afspraakId).rapportId = r.id;
    save(); m.close(); location.hash = '#/rapport/' + r.id;
  };
}

/* ---------- TB 80 hulpfuncties ---------- */
const JNN = ['Ja', 'Nee', 'n.v.t.'];
function maandenVerschil(a, b) { const A = parseD(a), B = parseD(b); return (A.getFullYear() - B.getFullYear()) * 12 + (A.getMonth() - B.getMonth()) + (A.getDate() - B.getDate()) / 31; }
/* TB 80 §7.2: >2 mnd na vervaldatum = voldoet niet; >2 mnd ervoor = vervaldatum schuift naar voren */
function vervalStatus(datum, verval) {
  if (!verval) return { cls: '', txt: 'Geen vervaldatum vastgelegd' };
  if (!datum) datum = todayIso();
  const m = maandenVerschil(datum, verval);
  if (m > 2) return { cls: 'bad', txt: 'Meer dan 2 maanden na vervaldatum — voldoet niet (TB 80 §7.2)' };
  if (m > 0) return { cls: 'warn', txt: 'Na vervaldatum, binnen 2 maanden' };
  if (m < -2) return { cls: 'info', txt: 'Meer dan 2 maanden vóór vervaldatum — vervaldatum schuift naar voren' };
  return { cls: 'ok', txt: 'Binnen termijn vervaldatum' };
}
function vervalKaart() {
  const t = todayIso(), rows = [];
  db.klanten.forEach(k => k.objecten.forEach(o => { if (o.vervaldatum) rows.push({ k, o, d: maandenVerschil(o.vervaldatum, t) }); }));
  const rel = rows.filter(x => x.d < 3).sort((a, b) => a.o.vervaldatum.localeCompare(b.o.vervaldatum));
  return `<div class="card"><h2>Vervaldata jaarlijks onderhoud <span class="badge red">TB 80 §7.2</span></h2>
    ${rel.length ? rel.map(({ k, o }) => { const st = vervalStatus(t, o.vervaldatum); const gepland = db.afspraken.find(a => a.objectId === o.id && a.datum >= t && /jaarlijks/i.test(a.type) && a.status !== 'Geannuleerd');
      return `<div class="list-item" style="cursor:pointer" data-k="${k.id}"><div class="grow"><b>${esc(k.naam)}</b> <span class="hint">${esc(o.naam)}</span><div class="hint">Vervaldatum ${fmtD(o.vervaldatum)} · ${gepland ? 'gepland op ' + fmtD(gepland.datum) : '<b style="color:var(--bad)">nog niet ingepland</b>'}</div></div><span class="badge ${st.cls === 'ok' ? 'info' : st.cls}">${st.cls === 'ok' ? 'Binnenkort' : st.cls === 'warn' ? 'Vervallen' : st.cls === 'bad' ? 'Te laat' : 'Ruim op tijd'}</span></div>`; }).join('')
    : '<div class="empty">Geen vervaldata binnen 3 maanden</div>'}
    <p class="hint" style="margin-bottom:0">Onderhoud dat meer dan 2 maanden na de vervaldatum wordt voltooid voldoet niet aan TB 80.</p></div>`;
}
function beschikbaarheid(o, jaar) {
  const H = (jaar % 4 === 0 && (jaar % 100 !== 0 || jaar % 400 === 0)) ? 8784 : 8760;
  const tot = Number((o.installatie || {}).aantalSprinklers) || 0;
  let som = 0;
  (o.beschikbaarheid || []).filter(e => (e.datum || '').startsWith(String(jaar))).forEach(e => { const R = tot ? Math.min(1, (Number(e.sprinklers) || 0) / tot) : 1; som += R * (Number(String(e.uren).replace(',', '.')) || 0); });
  return { H, som, pct: (H - som) / H * 100 };
}
const instVelden = pre => `${field('Systeemtype', pre + 'systeem', S().systeemTypes)}${field('Aangelegd volgens (voorschrift)', pre + 'ontwerpnorm')}${field('Gevarenklasse', pre + 'gevarenklasse')}
    ${field('Bouwjaar', pre + 'bouwjaar', 'number')}${field('Aantal sprinklers', pre + 'aantalSprinklers', 'number')}${field('Watervoorziening', pre + 'watervoorziening')}
    ${field('Pomp(en)', pre + 'pompen')}${field('Doormelding naar', pre + 'doormelding')}${field('Installatiecertificaat nr.', pre + 'certificaat')}
    ${field('Inspectie-instelling', pre + 'inspectie')}${field('Laatste inspectie', pre + 'laatsteInspectie', 'date')}${field('Vereiste installatiebeschikbaarheid (%)', pre + 'beschikbaarheidEis')}`;
/* Componenten per stuk: type + aantal + referentie + locatie. Elke regel = eigen registratieblad. */
function eenhedenEditor(el, lijst, o = {}) {
  const typen = db.sjabloon.filter(x => x.soort === 'component');
  const groepen = {}; typen.forEach(x => (groepen[x.groep || 'Overig'] = groepen[x.groep || 'Overig'] || []).push(x));
  const naam = x => (x.nr ? x.nr + ' · ' : '') + (x.kort || x.titel);
  el.innerHTML = `<div class="eh-add">
      <label class="f">Component toevoegen<select class="et">${Object.entries(groepen).map(([g, ss]) => `<optgroup label="${esc(g)}">${ss.map(x => `<option value="${esc(x.id)}"${x.id === ui.ehLaatste ? ' selected' : ''}>${esc(naam(x))}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="f" style="max-width:90px">Aantal<input type="number" class="ea" min="1" max="99" value="1"></label>
      <label class="f">Locatie (optioneel)<input class="el" placeholder="bv. Hal 1"></label>
      <button class="btn eb">+ Toevoegen</button></div>
    <div class="eh-sum"></div><div class="eh-tbl"></div>
    <p class="hint">De referentie wordt automatisch genummerd (bv. <i>Natte alarmklep 1</i>, <i>Natte alarmklep 2</i>) en is vrij aan te passen. In het rapport heet het registratieblad dan bv. <i>Natte alarmklep — Natte alarmklep 1, Hal 1</i>.</p>`;
  let tm;
  const changed = direct => { sum(); clearTimeout(tm); if (o.onChange) { if (direct) o.onChange(); else tm = setTimeout(o.onChange, 700); } };
  const sum = () => {
    const tel = {}; lijst.forEach(e => tel[e.blad] = (tel[e.blad] || 0) + 1);
    $('.eh-sum', el).innerHTML = lijst.length ? `<b>${lijst.length} component(en):</b> ` + Object.entries(tel).map(([b, n]) => `<span class="ehchip">${esc(bladKort(db, b))} <b>× ${n}</b></span>`).join(' ') : '';
  };
  const ed = tableEditor($('.eh-tbl', el), lijst, [
    { key: 'blad', label: 'Component (registratieblad)', type: 'select', options: () => typen.map(x => ({ v: x.id, l: naam(x) })), w: '250px' },
    { key: 'ref', label: 'Referentie', w: '210px', ph: 'bv. Natte alarmklep 1' },
    { key: 'locatie', label: 'Locatie', ph: 'bv. Hal 1' },
    { key: 'type', label: 'Type / omschrijving', ph: 'bv. DN150, merk' },
    { key: 'sprinklers', label: 'Sprinklers', type: 'number', w: '95px' }
  ], {
    move: true, addLabel: 'Losse regel', empty: 'Nog geen componenten — voeg ze hierboven toe (type, aantal en locatie).',
    newRow: () => nieuweEenheid(db, lijst, $('.et', el).value),
    onChange: (row, key) => {
      if (row && key === 'blad') { row.ref = nieuweEenheid(db, lijst.filter(x => x !== row), row.blad).ref; changed(true); return true; }
      changed(!row);
    }
  });
  $('.eb', el).onclick = () => {
    const blad = $('.et', el).value, n = Math.max(1, Math.min(99, parseInt($('.ea', el).value) || 1)), loc = $('.el', el).value.trim();
    ui.ehLaatste = blad;
    for (let i = 0; i < n; i++) lijst.push(nieuweEenheid(db, lijst, blad, loc));
    lijst.splice(0, lijst.length, ...sorteerEenheden(db, lijst));
    save(); ed.redraw(); changed(true); toast(`${n} × ${bladKort(db, blad)} toegevoegd`);
  };
  sum();
  return ed;
}

/* ================= RAPPORT (TB 80-2025 Bijlage 3) ================= */
function viewRapport(id) {
  const r = db.rapporten.find(x => x.id === id);
  if (!r) { app.innerHTML = '<div class="card">Rapport niet gevonden. <a href="#/rapporten">Terug</a></div>'; return; }
  const k = klantById(r.klantId), o = objById(k, r.objectId);
  const mon = S().monteurs.map(m => m.naam);
  const vs = vervalStatus(r.datum, r.vervaldatum);
  app.innerHTML = `
  <div class="sticky-actions"><div class="head" style="margin:0">
    <a href="#/rapporten" class="btn ghost sm">← Rapporten</a>
    <div><h1>${esc(r.nummer)}</h1><div class="sub">${esc(k?.naam || '—')} · ${esc(o?.naam || '')} · ${esc(r.onderhoudsType)}${r.deelonderhoud ? ` · <span class="badge warn" title="${esc((r.eenheden || []).map(eenheidLabel).join('; '))}">Deelonderhoud: ${(r.eenheden || []).length} component(en)</span>` : ''}</div></div>
    <span id="vg" class="hint"></span><div class="sp"></div>
    <button class="btn ghost sm" id="dup">Dupliceren</button><button class="btn danger sm" id="del">Verwijderen</button>
    ${r.status !== 'Definitief' ? '<button class="btn ghost" id="afr">✓ Afronden</button>' : ''}
    <a class="btn" href="#/print/${r.id}">⤓ Opslaan als PDF</a></div>
    <div class="jump"><a data-j="ra">Rapportgegevens</a><a data-j="da">Deel A · Algemeen</a><a data-j="d6">6–10 Bevindingen & gebreken</a><a data-j="db">Deel B · Matrix</a><a data-j="dc">Deel C · Registratiebladen</a><a data-j="dt">11 Verklaring & ondertekening</a></div></div>

  <div class="card" id="ra"><h2>Rapportgegevens</h2><div class="grid">
    ${field('Unieke referentie (rapportnummer)', 'nummer')}${field('Onderhoudstype', 'onderhoudsType', S().onderhoudsTypen.map(t => t.naam))}${field('Status', 'status', ['Concept', 'Definitief'])}
    ${field('Uitgevoerd door (monteur)', 'monteur', mon)}${field('Functie', 'functie')}${field('Geverifieerd door onderhoudsdeskundige', 'deskundige', mon)}
    ${field('Onderhoud afgerond op', 'datum', 'date')}${field('Vervaldatum (installatiegebonden)', 'vervaldatum', 'date')}
    <label class="f">Toets TB 80 §7.2<div style="padding-top:7px"><span class="badge ${vs.cls}">${esc(vs.txt)}</span></div></label>
    ${field('Bestede uren', 'uren')}${field('Referentie / ordernummer klant', 'referentie')}${field('Volgend onderhoud', 'volgendOnderhoud', 'date')}
    <label class="f">Klant<select id="kl">${opt(db.klanten.map(x => ({ v: x.id, l: x.naam })), r.klantId)}</select></label>
    <label class="f">Object<select id="ob">${opt((k?.objecten || []).map(x => ({ v: x.id, l: x.naam })), r.objectId)}</select></label>
  </div></div>

  <h2 class="deel" id="da">DEEL A — ALGEMEEN</h2>
  <div class="card"><h2>1 Locatie van het onderhoudsobject<span class="sp"></span><button class="btn sm ghost" id="ovn">↻ Gegevens overnemen van object</button></h2>
    <div class="cols"><div><h3>Object</h3><p>${esc(o?.naam)}<br>${esc(o?.adres)} ${esc(o?.plaats)}</p></div><div><h3>Opdrachtgever</h3><p>${esc(k?.naam)}<br>${esc(k?.adres)}, ${esc(k?.postcode)} ${esc(k?.plaats)}<br>${esc(k?.contact)} · ${esc(k?.telefoon)}</p></div></div>
    <h3>Beheerder</h3><div class="grid">${field('Naam', 'beheerder.naam')}${field('Telefoon', 'beheerder.telefoon')}${field('E-mail', 'beheerder.email')}</div>
    <details style="margin-top:14px"><summary><b>Gegevens VBB-installatie</b></summary>
      <div class="grid" style="margin-top:10px">${instVelden('installatie.')}</div>
      <p class="hint">De componenten (aantallen, referenties en locaties) staan bovenaan Deel C.</p></details>
  </div>
  <div class="card"><h2>2 Algemeen</h2>
    <div class="grid g2">
      <label class="f">2.1 Onderhoud uitgevoerd onder productcertificatie (CCV-schema Onderhoud VBB-installaties)<select data-f="productcertificatie">${opt([{ v: 'wel', l: 'Wel' }, { v: 'niet', l: 'Niet' }])}</select></label>
      <div class="hint" id="cert-txt" style="align-self:end"></div>
      ${field('2.2 Het volgende onderhoud is uitgevoerd', 'uitgevoerd', 'textarea', 'wide')}
      <div class="wide hint" id="afg"></div></div>
    <h3 style="margin-top:12px">2.4 Onderaannemers</h3><div id="oa"></div></div>
  <div class="card"><h2>3 Uitgangspunten en basisinformatie</h2>
    ${field('De VBB-installatie is aangelegd en geleverd volgens de volgende documenten', 'documenten', 'textarea', 'wide')}
    <h3 style="margin-top:12px">Het onderhoud is gebaseerd op de volgende basisinformatie</h3><div id="bi"></div></div>
  <div class="card"><h2>4 Uitsluitingen</h2>${field('Onderdelen die niet in het onderhoudscontract zijn opgenomen (duidelijke demarcatie)', 'uitsluitingen', 'textarea', 'wide')}</div>
  <div class="card"><h2>5 Specifieke onderhoudsaandachtspunten</h2><div class="grid g2">
    <label class="f">Is er sinds het vorige onderhoud brand geweest?<select data-f="brandSindsVorige">${opt(['Ja', 'Nee'], '', '—')}</select></label><div></div>
    ${field('Aandachtspunten specifiek voor deze VBB-installatie', 'aandachtspunten', 'textarea', 'wide')}</div></div>

  <div class="card" id="d6"><h2>6 Samenvatting onderhoudsbevindingen</h2><div id="sv"></div>
    <div class="grid g2" style="margin-top:12px">
      <label class="f">Installatie in werkende staat achtergelaten, met afsluiters in de juiste stand?<select data-f="werkendeStaat">${opt(['Ja', 'Nee'], '', '—')}</select></label>
      <label class="f">Eindoordeel<select data-f="conclusie">${opt(S().conclusies.map(c => c.naam), r.conclusie, '— kies —')}</select></label>
      ${field('Samenvatting', 'samenvattingTekst', 'textarea', 'wide')}</div></div>
  <div class="card"><h2>7 / 8 Geconstateerde gebreken</h2>
    <p class="hint">Categorie bepaalt de plek in het rapport: <b>7 — kan wachten</b> tot het volgende onderhoud, <b>8 — kan niet wachten</b>. Vink "Actie eigenaar" aan om het gebrek ook onder 9 te vermelden.</p><div id="gb"></div></div>
  <div class="card"><h2>9 Noodzakelijke acties eigenaar (of gedelegeerd beheerder)</h2>${field('Acties', 'actiesEigenaar', 'textarea', 'wide')}<div class="hint" id="ae"></div></div>
  <div class="card"><h2>10 Opmerkingen naar aanleiding van het uitgevoerde onderhoud</h2>${field('Opmerkingen', 'opmerkingen', 'textarea', 'wide')}</div>

  <h2 class="deel" id="db">DEEL B — ONDERHOUDSPROGRAMMA / MATRIX</h2>
  <div class="card"><h2>12 Inventarisatie componenten en onderhoudsmatrix<span class="sp"></span><button class="btn sm ghost" id="mxb">↻ Opnieuw uit sjabloon</button></h2>
    <p class="hint">Per component: wanneer voor het laatst onderhouden en wanneer uiterlijk weer. Vink <b>Nu uitgevoerd</b> aan om de datum van dit rapport als laatste uitvoering te zetten; "Uiterlijk volgende" wordt dan berekend.</p><div id="mx"></div></div>

  <h2 class="deel" id="dc">DEEL C — REGISTRATIEBLADEN</h2>
  <div class="card"><h2>Componenten in dit rapport <span class="hint">(aantallen, referentie en locatie)</span><span class="sp"></span>
    <button class="btn sm ghost" id="ehvan" title="Componentenlijst van het object overnemen">↓ Van object</button><button class="btn sm ghost" id="ehnaar" title="Nieuwe/gewijzigde componenten ook bij het object opslaan">↑ Bijwerken bij object</button></h2>
    <p class="hint" style="margin-top:-6px">Elk component krijgt hieronder een eigen registratieblad en eigen regels in de onderhoudsmatrix (Deel B). Toevoegen, verwijderen of hernoemen werkt direct door; ingevulde gegevens blijven behouden.</p>
    <div id="eh"></div></div>
  <div class="card"><h2>Registratiebladen per component <span class="badge red">TB 80-2025 Bijlage 3</span><span class="sp"></span>
    <button class="btn sm ghost" id="herbouw">↻ Opnieuw uit sjabloon</button></h2>
    <p class="hint" style="margin-top:-6px">Per punt: <b>Goed</b>, <b>Afwijking</b>, <b>N.v.t.</b> of open. Bij metingen/registraties vul je de <b>vereiste</b> en <b>gemeten</b> waarde in; de maateenheid staat erachter. De controleteksten komen letterlijk uit de norm en zijn niet aanpasbaar. Een afwijking zet je met één klik om in een gebrek.</p>
    <div class="toolbar" style="margin:6px 0 12px"><input id="clz" placeholder="Zoek in registratiebladen…"><label class="chk"><input type="checkbox" id="clopen"> Alleen open punten</label></div>
    <div id="cl"></div></div>
  <div class="card"><h2>Gebruikte materialen / vervangen onderdelen <span class="hint">(aanvulling)</span></h2><div id="mat"></div></div>

  <div class="card" id="dt"><h2>11 Verklaring en ondertekening</h2><p id="verkl" style="background:var(--primary-l);padding:10px 14px;border-radius:8px"></p>
    <div class="cols">
      <div><label class="f">Handtekening ${esc(r.deskundige || r.monteur || '')} ${r.functie ? '(' + esc(r.functie) + ')' : ''}</label><canvas class="sig" id="sigM"></canvas><button class="btn sm ghost" id="clrM" style="margin-top:6px">Wissen</button></div>
      <div>${field('Voor ontvangst namens opdrachtgever/beheerder (naam)', 'naamKlant')}<canvas class="sig" id="sigK" style="margin-top:6px"></canvas><button class="btn sm ghost" id="clrK" style="margin-top:6px">Wissen</button></div>
    </div><p class="hint">Teken met muis, pen of vinger. De handtekening wordt automatisch opgeslagen.</p></div>`;

  const upd = () => {
    const v = voortgang(r); $('#vg').innerHTML = `${v.ing}/${v.tot} punten · ${v.afw} afwijking(en)`;
    $('#cert-txt').textContent = r.productcertificatie === 'niet' ? 'Het onderhoud is niet uitgevoerd onder productcertificatie conform het certificatieschema: Onderhoud VBB installaties.' : 'Het onderhoud is uitgevoerd onder productcertificatie conform Onderhoud VBB-installaties.';
    $('#afg').innerHTML = `<b>2.3</b> Het onderhoud is afgerond op: <b>${fmtD(r.datum, { day: 'numeric', month: 'long', year: 'numeric' })}</b> door: <b>${esc(r.deskundige || r.monteur || '—')}</b>`;
    $('#verkl').textContent = verklaring(r);
    const ae = r.gebreken.filter(g => g.actieEigenaar && !g.hersteld);
    $('#ae').innerHTML = ae.length ? 'Uit de gebreken (wordt automatisch vermeld): ' + ae.map(g => '• ' + esc(g.omschrijving)).join(' ') : '';
  };
  bind(app, r, p => { if (['monteur', 'nummer', 'datum', 'vervaldatum', 'onderhoudsType'].includes(p)) { if (p === 'monteur') r.functie = (S().monteurs.find(m => m.naam === r.monteur) || {}).functie || r.functie; save(); viewRapport(id); return; } upd(); });
  upd();
  $$('.jump a', app).forEach(a => a.onclick = () => $('#' + a.dataset.j).scrollIntoView({ behavior: 'smooth', block: 'start' }));
  $('#kl').onchange = e => { r.klantId = e.target.value; r.objectId = klantById(r.klantId).objecten[0]?.id || ''; save(); viewRapport(id); };
  $('#ob').onchange = e => { r.objectId = e.target.value; save(); viewRapport(id); };
  $('#ovn').onclick = () => { const ob = objById(klantById(r.klantId), r.objectId); if (!ob || !confirm('Beheerder, installatiegegevens, documenten, uitsluitingen en aandachtspunten overnemen van het object?')) return; r.installatie = clone(ob.installatie); r.beheerder = clone(ob.beheerder || {}); r.documenten = ob.documenten || ''; r.uitsluitingen = ob.uitsluitingen || ''; r.aandachtspunten = ob.aandachtspunten || ''; r.vervaldatum = ob.vervaldatum || ''; save(); viewRapport(id); };
  $('#afr') && ($('#afr').onclick = () => {
    const ob = objById(klantById(r.klantId), r.objectId);
    const jaarlijks = (S().onderhoudsTypen.find(t => t.naam === r.onderhoudsType)?.intervallen || '').includes('J');
    let nieuweVerval = '';
    if (ob && jaarlijks && !r.deelonderhoud) { const basis = r.vervaldatum && maandenVerschil(r.datum, r.vervaldatum) >= -2 ? r.vervaldatum : r.datum; nieuweVerval = addYears(basis, 1); }
    if (!confirm(`Rapport ${r.nummer} afronden?\n\n• Status wordt Definitief\n• De uitgevoerde matrixtaken (Deel B) worden bijgewerkt bij het object\n• Het onderhoud wordt genoteerd in het logboek van het object${r.deelonderhoud ? '\n• Deelonderhoud: de vervaldatum van het object blijft ongewijzigd' : ''}${nieuweVerval ? `\n• Vervaldatum van het object wordt ${fmtD(nieuweVerval)} (TB 80 §7.2)` : ''}`)) return;
    r.status = 'Definitief';
    if (ob) { ob.matrix = ob.matrix || []; matrixTerug(ob.matrix, r.matrix); if (nieuweVerval) ob.vervaldatum = nieuweVerval; zorgLogboek(db, klantById(r.klantId), ob); logRapport(ob, r); }
    const a = db.afspraken.find(x => x.id === r.afspraakId); if (a) a.status = 'Uitgevoerd';
    save(); toast('Rapport afgerond'); viewRapport(id);
  });
  $('#dup').onclick = () => { const n = maakRapport(db, { klantId: r.klantId, objectId: r.objectId, type: r.onderhoudsType, datum: todayIso(), monteur: r.monteur, eenheidIds: (r.eenheden || []).map(e => e.id) }); db.rapporten.push(n); save(); toast('Nieuw rapport op basis van dit object (open gebreken en matrix meegenomen)'); location.hash = '#/rapport/' + n.id; };
  $('#del').onclick = () => { if (!confirmDel('Rapport ' + r.nummer + ' definitief verwijderen?')) return; db.rapporten.splice(db.rapporten.indexOf(r), 1); db.afspraken.forEach(a => { if (a.rapportId === r.id) a.rapportId = ''; }); save(); location.hash = '#/rapporten'; };

  tableEditor($('#oa'), r.onderaannemers, [{ key: 'bedrijf', label: 'Bedrijf' }, { key: 'werkzaamheden', label: 'Werkzaamheden' }, { key: 'datum', label: 'Datum', type: 'date', w: '150px' }, { key: 'rapportnummer', label: 'Rapportnummer', w: '150px' }], { addLabel: 'Onderaannemer', empty: 'Geen onderaannemers' });
  tableEditor($('#bi'), r.basisinfo, [{ key: 'tekst', label: 'Basisinformatie' }, { key: 'waarde', label: 'Aanwezig', type: 'select', options: JNN, w: '120px' }, { key: 'opmerking', label: 'Document / datum / opmerking', w: '35%' }], { addLabel: 'Regel' });
  tableEditor($('#sv'), r.samenvatting, [{ key: 'tekst', label: 'Onderwerp' }, { key: 'waarde', label: 'In orde', type: 'select', options: JNN, w: '120px' }, { key: 'opmerking', label: 'Opmerkingen', w: '40%' }], { addLabel: 'Onderwerp', rowClass: x => x.waarde === 'Nee' ? 'rowbad' : '', onChange: (row, key) => key === 'waarde' });
  const gbEd = tableEditor($('#gb'), r.gebreken, [
    { key: 'categorie', label: 'Punt', type: 'select', options: () => S().categorieen.map(c => ({ v: c.code, l: (c.code === 'N' ? '8 — ' : '7 — ') + (c.kort || c.naam) })), w: '170px' },
    { key: 'omschrijving', label: 'Omschrijving gebrek', type: 'textarea' }, { key: 'locatie', label: 'Locatie', w: '130px' },
    { key: 'actie', label: 'Actie / advies', type: 'textarea' }, { key: 'termijn', label: 'Termijn', w: '110px' },
    { key: 'actieEigenaar', label: 'Actie eigenaar', type: 'checkbox', w: '60px' }, { key: 'hersteld', label: 'Hersteld', type: 'checkbox', w: '60px' }],
    { addLabel: 'Gebrek', empty: 'Geen gebreken geconstateerd', onChange: upd, rowClass: g => g.categorie === 'N' && !g.hersteld ? 'rowbad' : '', newRow: () => ({ id: uid(), categorie: 'W', omschrijving: '', locatie: '', actie: '', termijn: catBy('W').termijn || '', actieEigenaar: false, hersteld: false }) });
  const mxCls = x => x.volgende && x.volgende < r.datum ? 'rowbad' : (x.volgende && maandenVerschil(x.volgende, r.datum) < 12 ? 'rowwarn' : '');
  const mxEd = tableEditor($('#mx'), r.matrix, [{ key: 'component', label: 'Component', type: 'ro', w: '270px' }, { key: 'taak', label: 'Taak (meerjaarlijks)', type: 'ro' }, { key: 'jaren', label: 'Freq. (jaar)', type: 'ro', w: '80px' }, { key: 'verwijzing', label: 'Verw. TB 80', type: 'ro', w: '80px' }, { key: 'laatst', label: 'Laatst onderhouden', type: 'date', w: '150px' }, { key: 'volgende', label: 'Uiterlijk volgende', type: 'date', w: '150px' }, { key: 'uitgevoerd', label: 'Nu uitgevoerd', type: 'checkbox', w: '70px' }],
    { fixed: true, empty: 'Geen meerjaarlijkse taken voor de componenten in dit rapport', rowClass: mxCls, onChange: (x, key) => { if (!x) return; if (key === 'uitgevoerd' && x.uitgevoerd) x.laatst = r.datum; if (['uitgevoerd', 'laatst', 'jaren'].includes(key)) { x.volgende = addYears(x.laatst, Number(x.jaren)); save(); return true; } } });
  $('#mxb').onclick = () => { if (!confirm('Matrix bijwerken uit het sjabloon (Instellingen › Onderhoudsmatrix) en de componenten van dit rapport? Ingevulde data blijven behouden.')) return; r.matrix.splice(0, r.matrix.length, ...syncMatrix(db, r.matrix, r.eenheden)); save(); mxEd.redraw(); };
  tableEditor($('#mat'), r.materialen, [{ key: 'omschrijving', label: 'Omschrijving' }, { key: 'aantal', label: 'Aantal', w: '100px' }], { addLabel: 'Materiaal' });

  // ---- Deel C checklist ----
  const ints = S().intervallen.map(i => ({ v: i.code, l: i.code }));
  const filt = { z: '', open: false };
  const drawCL = () => {
    let lastGroep = '';
    $('#cl').innerHTML = r.checklist.map((s, si) => {
      const ok = s.items.filter(i => i.status).length;
      const zichtbaar = it => (!filt.open || !it.status) && (!filt.z || (s.titel + ' ' + it.tekst + ' ' + it.opmerking).toLowerCase().includes(filt.z));
      const its = s.items.map((it, ii) => [it, ii]).filter(([it]) => zichtbaar(it));
      if ((filt.z || filt.open) && !its.length) return '';
      let lastSub = null;
      const gh = s.groep && s.groep !== lastGroep ? `<div class="cl-groep">REGISTRATIEBLADEN — ${esc(s.groep)}</div>` : ''; lastGroep = s.groep || lastGroep;
      return gh + `<div class="cl-sec" data-s="${si}"><div class="cl-head">${s.nr ? `<span class="cl-nr">${esc(s.nr)}</span>` : ''}<span class="cl-titel">${esc(s.titel)}</span><span class="cl-count">${ok}/${s.items.length}</span>
        <button class="btn sm ghost" data-allok title="Alle open punten op Goed">Alles goed</button><button class="btn sm ghost" data-allnvt>N.v.t.</button></div>
        ${s.notitie ? `<div class="cl-note">${esc(s.notitie)}</div>` : ''}
        ${its.map(([it, ii]) => { const sh = it.sub && it.sub !== lastSub ? `<div class="cl-sub">${esc(it.sub)}</div>` : ''; lastSub = it.sub; return sh + `<div class="cl-row ${it.status === 'afw' ? 'afw' : ''}" data-i="${ii}">
          <div class="cl-t"><span class="cl-l">${esc(it.nr)}</span><span class="txt">${esc(it.tekst)}</span></div>
          <span class="cl-iv" title="Interval">${esc(it.interval)}</span>
          <div class="st">${[['ok', '✓ Goed'], ['afw', '✗ Afw.'], ['nvt', 'N.v.t.'], ['', 'Open']].map(([v, l]) => `<button data-sv="${v}" class="${v || 'open'}${it.status === v ? ' on' : ''}">${l}</button>`).join('')}</div>
          ${it.soort === 'm' ? ['vereist', 'gemeten'].map(f => `<span class="val"><input data-k="${f}" value="${esc(it[f])}" placeholder="${f === 'vereist' ? 'Vereist' : 'Gemeten'}"${it.kenmerk === 'datum' ? ' title="Datum (dd-mm-jjjj)"' : ''}>${it.kenmerk && it.kenmerk !== 'datum' ? `<i>${esc(it.kenmerk)}</i>` : ''}</span>`).join('') : '<span></span><span></span>'}
          <textarea rows="1" data-k="opmerking" placeholder="Opmerking">${esc(it.opmerking)}</textarea>
          <div style="white-space:nowrap;text-align:right">${it.status === 'afw' ? '<button class="btn sm ghost" data-tk title="Gebrek aanmaken">→ Gebrek</button>' : ''}</div>
        </div>`; }).join('')}</div>`;
    }).join('') || '<div class="empty">Geen registratiebladen — voeg hierboven componenten toe.</div>';
  };
  drawCL();
  $('#clz').oninput = e => { filt.z = e.target.value.toLowerCase(); drawCL(); };
  $('#clopen').onchange = e => { filt.open = e.target.checked; drawCL(); };
  $('#herbouw').onclick = () => { if (!confirm('Registratiebladen opnieuw opbouwen uit het sjabloon voor "' + r.onderhoudsType + '" en de componenten van dit rapport? Ingevulde gegevens van gelijke punten blijven behouden; zelf toegevoegde bladen/punten vervallen.')) return; const sk = s => (s.eenheid || s.titel) + '|'; const oud = {}; r.checklist.forEach(s => s.items.forEach(i => { if (i.bron) oud[sk(s) + i.bron] = i; })); r.checklist = bouwChecklist(db, r.onderhoudsType, r.eenheden); r.checklist.forEach(s => s.items.forEach(i => { const x = oud[sk(s) + i.bron]; if (x) ['status', 'opmerking', 'vereist', 'gemeten'].forEach(f => i[f] = x[f]); })); save(); drawCL(); upd(); };
  const ehSync = () => { syncChecklist(db, r); r.matrix.splice(0, r.matrix.length, ...syncMatrix(db, r.matrix, r.eenheden)); save(); drawCL(); mxEd.redraw(); upd(); };
  r.eenheden = r.eenheden || [];
  let ehEd = eenhedenEditor($('#eh'), r.eenheden, { onChange: ehSync });
  $('#ehvan').onclick = () => { const ob = objById(klantById(r.klantId), r.objectId); if (!ob || !confirm('Componentenlijst van het object overnemen? Registratiebladen van componenten die niet bij het object staan vervallen.')) return; r.eenheden.splice(0, r.eenheden.length, ...clone(ob.eenheden || [])); ehEd = eenhedenEditor($('#eh'), r.eenheden, { onChange: ehSync }); ehSync(); toast('Componenten overgenomen van object'); };
  $('#ehnaar').onclick = () => { const ob = objById(klantById(r.klantId), r.objectId); if (!ob || !confirm('Componenten van dit rapport bijwerken bij object "' + ob.naam + '"? Nieuwe componenten worden toegevoegd en gewijzigde referenties/locaties overgenomen; componenten die niet in dit rapport staan blijven bij het object.')) return; ob.eenheden = ob.eenheden || []; r.eenheden.forEach(e => { const x = ob.eenheden.find(o => o.id === e.id); if (x) Object.assign(x, clone(e)); else ob.eenheden.push(clone(e)); }); ob.eenheden.splice(0, ob.eenheden.length, ...sorteerEenheden(db, ob.eenheden)); ob.matrix = syncMatrix(db, ob.matrix, ob.eenheden); save(); toast('Componenten bijgewerkt bij het object'); };
  const cl = $('#cl');
  const loc = e => { const sec = e.target.closest('[data-s]'); const row = e.target.closest('[data-i]'); return { s: sec && r.checklist[+sec.dataset.s], si: sec && +sec.dataset.s, it: sec && row && r.checklist[+sec.dataset.s].items[+row.dataset.i], ii: row && +row.dataset.i }; };
  cl.addEventListener('input', e => { const { it } = loc(e); if (it && e.target.dataset.k) { it[e.target.dataset.k] = e.target.value; save(); } });
  cl.addEventListener('change', e => { const { it } = loc(e); if (it && e.target.dataset.k) { it[e.target.dataset.k] = e.target.value; save(); } });
  cl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { s, si, it, ii } = loc(e);
    if (b.dataset.sv !== undefined) it.status = b.dataset.sv;
    else if (b.hasAttribute('data-allok')) s.items.forEach(i => { if (!i.status) i.status = 'ok'; });
    else if (b.hasAttribute('data-allnvt')) s.items.forEach(i => i.status = 'nvt');
    else if (b.hasAttribute('data-tk')) { r.gebreken.push({ id: uid(), categorie: 'W', omschrijving: `${s.titel} — ${it.tekst}${it.opmerking ? ': ' + it.opmerking : ''}`, locatie: '', actie: '', termijn: catBy('W').termijn || '', actieEigenaar: false, hersteld: false }); gbEd.redraw(); upd(); toast('Gebrek toegevoegd onder 7 (kan wachten) — pas zo nodig aan naar 8'); save(); return; }
    else return;
    save(); drawCL(); upd();
  });

  const pm = signaturePad($('#sigM'), r.handtekeningMonteur, v => { r.handtekeningMonteur = v; save(); });
  const pk = signaturePad($('#sigK'), r.handtekeningKlant, v => { r.handtekeningKlant = v; save(); });
  $('#clrM').onclick = () => pm.clear(); $('#clrK').onclick = () => pk.clear();
}
function verklaring(r) {
  const rs = S().rapport, t = r.productcertificatie === 'niet' ? rs.verklaringNiet : rs.verklaringGecertificeerd;
  return (t || '').replace(/\{bedrijf\}/g, S().bedrijf.naam);
}

/* ================= PDF / AFDRUK ================= */
function viewPrint(id) {
  const r = db.rapporten.find(x => x.id === id);
  if (!r) { location.hash = '#/rapporten'; return; }
  const k = klantById(r.klantId) || {}, o = objById(k, r.objectId) || {}, b = S().bedrijf, rs = S().rapport, inst = r.installatie || {}, bh = r.beheerder || {};
  const v = voortgang(r);
  const mk = (w, i) => { w = (w || '').trim(); return esc(w && i.kenmerk && i.kenmerk !== 'datum' && !w.endsWith(i.kenmerk) ? w + ' ' + i.kenmerk : w); };
  const kv = rows => `<div class="kv">${rows.filter(x => x).map(([a, c]) => `<div><b>${esc(a)}</b><span>${esc(c ?? '') || '—'}</span></div>`).join('')}</div>`;
  const stTxt = { ok: '<span class="s-ok">✓ Goed</span>', afw: '<span class="s-afw">✗ Afwijking</span>', nvt: '<span class="s-nvt">n.v.t.</span>', '': '<span class="s-nvt">—</span>' };
  const lijst = t => (t || '').trim() ? `<p style="white-space:pre-wrap;margin:4px 0">${esc(t)}</p>` : '<p style="margin:4px 0">Geen.</p>';
  const dl = { day: 'numeric', month: 'long', year: 'numeric' };
  const gebrekTabel = gs => gs.length ? `<table><thead><tr><th style="width:4%">#</th><th>Omschrijving</th><th style="width:15%">Locatie</th><th style="width:25%">Actie / advies</th><th style="width:11%">Termijn</th><th style="width:9%">Status</th></tr></thead><tbody>${gs.map((g, i) => `<tr><td>${i + 1}</td><td>${esc(g.omschrijving)}</td><td>${esc(g.locatie)}</td><td>${esc(g.actie)}</td><td>${esc(g.termijn)}</td><td>${g.hersteld ? '<span class="s-ok">Hersteld</span>' : '<span class="s-afw">Open</span>'}</td></tr>`).join('')}</tbody></table>` : '<p style="margin:4px 0">Geen.</p>';
  const jnn = (rows) => `<table><thead><tr><th>Onderwerp</th><th style="width:6%">Ja</th><th style="width:6%">Nee</th><th style="width:6%">nvt</th><th style="width:38%">Opmerkingen</th></tr></thead><tbody>${rows.map(x => `<tr><td>${esc(x.tekst)}</td><td class="c">${x.waarde === 'Ja' ? '■' : ''}</td><td class="c">${x.waarde === 'Nee' ? '<b style="color:var(--bad)">■</b>' : ''}</td><td class="c">${x.waarde === 'n.v.t.' ? '■' : ''}</td><td>${esc(x.opmerking)}</td></tr>`).join('')}</tbody></table>`;
  const ae = r.gebreken.filter(g => g.actieEigenaar && !g.hersteld);
  let lastGroep = '';
  const deelC = r.checklist.map(s => {
    const items = s.items.filter(i => rs.toonLegeItems || i.status || i.gemeten || i.opmerking);
    if (!items.length) return '';
    let lastSub = null;
    const gh = s.groep && s.groep !== lastGroep ? `<h3 class="rgroep">REGISTRATIEBLADEN — ${esc(s.groep.toUpperCase())}</h3>` : ''; lastGroep = s.groep || lastGroep;
    return gh + `<table class="rblad"><thead><tr><th colspan="6" class="rtitel">${s.nr ? esc(s.nr) + '&nbsp; ' : ''}${esc(s.titel)}</th></tr><tr><th style="width:4%"></th><th>Omschrijving</th><th style="width:13%">Vereist</th><th style="width:13%">Gemeten</th><th style="width:11%">Resultaat</th><th style="width:22%">Opmerking</th></tr></thead><tbody>
      ${items.map(i => { const sh = i.sub && i.sub !== lastSub ? `<tr class="sectiontitle"><td colspan="6">${esc(i.sub)}</td></tr>` : ''; lastSub = i.sub; return sh + `<tr><td>${esc(i.nr)}</td><td>${esc(i.tekst)}</td><td>${mk(i.vereist, i)}</td><td>${mk(i.gemeten, i)}</td><td>${stTxt[i.status || '']}</td><td>${esc(i.opmerking)}</td></tr>`; }).join('')}</tbody></table>`;
  }).join('');
  const doc = `
  <div class="dhead">
    <div>${b.logo ? `<img src="${b.logo}">` : `<div style="display:flex;align-items:center;gap:8px;color:var(--primary)">${logoSVG(S().kleur, 40)}<span style="font-size:20pt;font-weight:800">${esc(b.naam)}</span></div>`}
      <div style="margin-top:8px"><h1>${esc(rs.titel)}</h1><div style="color:#555">conform ${esc(rs.norm)}</div></div></div>
    <div class="comp"><b style="color:var(--primary-d);font-size:10pt">${esc(b.naam)}</b><br>${esc(b.adres)}<br>${esc(b.postcode)} ${esc(b.plaats)}<br>T ${esc(b.telefoon)}<br>${esc(b.email)}<br>${esc(b.website)}<br>KvK ${esc(b.kvk)}</div>
  </div>
  ${kv([['Referentie', r.nummer], ['Onderhoud afgerond op', fmtD(r.datum, dl)], ['Soort onderhoud', r.onderhoudsType], ['Status', r.status], ['Vervaldatum', r.vervaldatum ? fmtD(r.vervaldatum, dl) : ''], ['Referentie opdrachtgever', r.referentie]])}
  ${r.conclusie ? `<div class="concl" style="border-color:${conclKleur(r.conclusie)};color:${conclKleur(r.conclusie)}">${esc(r.conclusie)}</div>` : ''}
  <h2 class="deelh">DEEL A: ALGEMEEN</h2>
  <h2>1 Locatie van het onderhoudsobject</h2>
  ${kv([['Object', o.naam], ['Adres object', `${o.adres || ''} ${o.plaats || ''}`], ['Opdrachtgever', k.naam], ['Adres opdrachtgever', `${k.adres || ''}, ${k.postcode || ''} ${k.plaats || ''}`], ['Contactpersoon', `${k.contact || ''} · ${k.telefoon || ''}`], ['Klantnummer', k.klantnummer], ['Beheerder', bh.naam], ['Telefoon / e-mail beheerder', [bh.telefoon, bh.email].filter(Boolean).join(' · ')]])}
  <h3 class="sub3">Gegevens VBB-installatie</h3>
  ${kv([['Systeemtype', inst.systeem], ['Aangelegd volgens', inst.ontwerpnorm], ['Gevarenklasse', inst.gevarenklasse], ['Bouwjaar', inst.bouwjaar], ['Aantal sprinklers', inst.aantalSprinklers], ['Watervoorziening', inst.watervoorziening], ['Pomp(en)', inst.pompen], ['Doormelding', inst.doormelding], ['Installatiecertificaat', inst.certificaat], ['Inspectie-instelling', inst.inspectie]])}
  ${(r.eenheden || []).length ? `<h3>Componenten (${r.eenheden.length})</h3><table><thead><tr><th style="width:5%">#</th><th style="width:27%">Component</th><th style="width:24%">Referentie</th><th>Locatie</th><th style="width:20%">Type</th><th style="width:9%">Sprinklers</th></tr></thead><tbody>${r.eenheden.map((e, i) => `<tr><td>${i + 1}</td><td>${esc(((db.sjabloon.find(x => x.id === e.blad) || {}).titel) || e.blad)}</td><td>${esc(e.ref)}</td><td>${esc(e.locatie)}</td><td>${esc(e.type)}</td><td>${esc(e.sprinklers)}</td></tr>`).join('')}</tbody></table>` : ''}
  <h2>2 Algemeen</h2>
  <p>2.1 Het onderhoud is uitgevoerd conform: Technisch Bulletin 80: Beheer en Onderhoud van VBB-installaties.<br>${r.productcertificatie === 'niet' ? 'Het onderhoud is niet uitgevoerd onder productcertificatie conform het certificatieschema: Onderhoud VBB installaties.' : 'Het onderhoud is uitgevoerd onder productcertificatie conform Onderhoud VBB-installaties.'}</p>
  <p style="margin-bottom:2px">2.2 Het volgende onderhoud is uitgevoerd:</p>${lijst(r.uitgevoerd)}
  <p>2.3 Het onderhoud is afgerond op: <b>${fmtD(r.datum, dl)}</b> door: <b>${esc(r.deskundige || r.monteur)}</b>${r.functie && !r.deskundige ? ' (' + esc(r.functie) + ')' : ''}.</p>
  <p style="margin-bottom:2px">2.4 De volgende onderaannemers hebben werkzaamheden uitgevoerd:</p>
  ${r.onderaannemers.length ? '<ul>' + r.onderaannemers.map(x => `<li>${esc(x.bedrijf)} voor ${esc(x.werkzaamheden)}${x.datum ? ' (' + fmtD(x.datum) + ')' : ''}${x.rapportnummer ? ', rapportnr. ' + esc(x.rapportnummer) : ''}</li>`).join('') + '</ul>' : '<p style="margin:4px 0">Geen.</p>'}
  <h2>3 Uitgangspunten en basisinformatie</h2>
  <p style="margin-bottom:2px">De VBB-installatie is aangelegd en geleverd volgens de volgende documenten:</p>${lijst(r.documenten)}
  <p style="margin-bottom:4px">Het onderhoud is gebaseerd op de volgende basisinformatie:</p>
  <table><thead><tr><th style="width:12%">ja/nee</th><th>Basisinformatie</th><th style="width:35%">Opmerking</th></tr></thead><tbody>${r.basisinfo.map(x => `<tr><td><b>${esc(x.waarde || '—')}</b></td><td>${esc(x.tekst)}</td><td>${esc(x.opmerking)}</td></tr>`).join('')}</tbody></table>
  <h2>4 Uitsluitingen</h2><p style="margin-bottom:2px">De volgende onderdelen van de VBB-installatie zijn niet in het onderhoudscontract opgenomen:</p>${lijst(r.uitsluitingen)}
  <h2>5 Specifieke onderhoudsaandachtspunten voor deze VBB-installatie</h2>
  <p style="margin:4px 0">• Is er sinds het vorige onderhoud brand geweest? <b>${esc(r.brandSindsVorige || '—')}</b></p>${(r.aandachtspunten || '').trim() ? lijst(r.aandachtspunten) : ''}
  <h2>6 Samenvatting onderhoudsbevindingen</h2>
  ${jnn(r.samenvatting)}
  <p>De installatie is <b>${r.werkendeStaat === 'Nee' ? 'NIET' : r.werkendeStaat === 'Ja' ? '' : '…'}</b> in werkende staat achtergelaten, met afsluiters in de juiste stand.</p>
  ${r.samenvattingTekst ? `<p style="white-space:pre-wrap">${esc(r.samenvattingTekst)}</p>` : ''}
  <p style="font-size:8.5pt;color:#555">Gecontroleerd: ${v.ing} van ${v.tot} punten · afwijkingen: ${v.afw} (zie Deel C)</p>
  <h2>7 Geconstateerde gebreken die kunnen wachten tot het volgende onderhoud</h2>${gebrekTabel(r.gebreken.filter(g => g.categorie !== 'N'))}
  <h2>8 Geconstateerde gebreken die niet kunnen wachten tot het volgende onderhoud</h2>${gebrekTabel(r.gebreken.filter(g => g.categorie === 'N'))}
  <h2>9 Noodzakelijke acties eigenaar (of de gedelegeerd beheerder) VBB-installatie</h2>
  ${ae.length ? '<ul>' + ae.map(g => `<li>${esc(g.omschrijving)}${g.actie ? ' — ' + esc(g.actie) : ''}${g.termijn ? ' (' + esc(g.termijn) + ')' : ''}</li>`).join('') + '</ul>' : ''}${(r.actiesEigenaar || '').trim() || !ae.length ? lijst(r.actiesEigenaar) : ''}
  <h2>10 Opmerkingen naar aanleiding van het uitgevoerde onderhoud</h2>${lijst(r.opmerkingen)}
  <h2>11 Verklaring</h2><p>${esc(verklaring(r))}</p>
  <div class="sigs"><div class="box"><b>Namens ${esc(b.naam)}</b><br>Naam: ${esc(r.deskundige || r.monteur)}<br>Functie: ${esc(r.deskundige ? (S().monteurs.find(m => m.naam === r.deskundige) || {}).functie || '' : r.functie)}<br>Datum: ${fmtD(r.datum)}<br>${r.handtekeningMonteur ? `<img src="${r.handtekeningMonteur}">` : ''}</div>
    <div class="box"><b>Voor ontvangst namens opdrachtgever / beheerder</b><br>Naam: ${esc(r.naamKlant)}<br>Datum: ${r.naamKlant ? fmtD(r.datum) : ''}<br>${r.handtekeningKlant ? `<img src="${r.handtekeningKlant}">` : ''}</div></div>
  <div class="pb"></div>
  <h2 class="deelh">DEEL B: ONDERHOUDSPROGRAMMA / MATRIX</h2>
  <h2>12 Inventarisatie componenten en onderhoudsmatrix</h2>
  <table><thead><tr><th>Component</th><th>Taak</th><th style="width:7%">Freq. (jaar)</th><th style="width:8%">Verw.</th><th style="width:13%">Laatst onderhouden</th><th style="width:13%">Uiterlijk volgende</th></tr></thead><tbody>
  ${r.matrix.map(x => `<tr><td>${esc(x.component)}</td><td>${esc(x.taak)}${x.uitgevoerd ? ' <b class="s-ok">(dit onderhoud)</b>' : ''}</td><td>${esc(String(x.jaren).replace('.', ','))}</td><td>${esc(x.verwijzing)}</td><td>${x.laatst ? fmtD(x.laatst) : '—'}</td><td${x.volgende && x.volgende < r.datum ? ' class="s-afw"' : ''}>${x.volgende ? fmtD(x.volgende) : '—'}</td></tr>`).join('') || '<tr><td colspan="6">Geen meerjaarlijkse componenten</td></tr>'}</tbody></table>
  <div class="pb"></div>
  <h2 class="deelh">DEEL C: REGISTRATIEBLADEN</h2>
  ${deelC || '<p>Geen registraties.</p>'}
  ${r.materialen.length ? `<h2>Gebruikte materialen / vervangen onderdelen</h2><table><thead><tr><th>Omschrijving</th><th style="width:15%">Aantal</th></tr></thead><tbody>${r.materialen.map(m => `<tr><td>${esc(m.omschrijving)}</td><td>${esc(m.aantal)}</td></tr>`).join('')}</tbody></table>` : ''}
  <div class="foot">${esc(rs.voettekst)}<br>${esc(b.naam)} · ${esc(b.certificering)} · KvK ${esc(b.kvk)} · BTW ${esc(b.btw)} · ${esc(b.iban)}</div>`;
  const naam = `${rs.titel} ${r.nummer} - ${k.naam || ''}`.replace(/[\\/:*?"<>|]/g, '');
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
    $('#lst').innerHTML = `<table class="tbl click"><thead><tr><th>Klant</th><th>Plaats</th><th>Contactpersoon</th><th>Objecten</th><th>Vervaldatum</th><th>Laatste rapport</th><th>Volgende afspraak</th><th>Open gebreken</th></tr></thead><tbody>
      ${rows.map(k => { const rap = db.rapporten.filter(r => r.klantId === k.id).sort((a, b) => b.datum.localeCompare(a.datum)); const vol = db.afspraken.filter(a => a.klantId === k.id && a.datum >= todayIso() && a.status !== 'Geannuleerd').sort((a, b) => a.datum.localeCompare(b.datum))[0]; const open = rap.reduce((n, r) => n + r.gebreken.filter(t => !t.hersteld).length, 0); const vd = k.objecten.map(o => o.vervaldatum).filter(Boolean).sort()[0]; const vs = vd ? vervalStatus(todayIso(), vd) : null;
        return `<tr data-k="${k.id}"><td><b>${esc(k.naam)}</b><div class="hint">${esc(k.klantnummer)}</div></td><td>${esc(k.plaats)}</td><td>${esc(k.contact)}<div class="hint">${esc(k.telefoon)}</div></td><td>${k.objecten.length}</td><td>${vd ? `${fmtD(vd)}${vs.cls === 'warn' || vs.cls === 'bad' ? ` <span class="badge ${vs.cls}">vervallen</span>` : ''}` : '—'}</td><td>${rap[0] ? fmtD(rap[0].datum) : '—'}</td><td>${vol ? fmtD(vol.datum) + ' · ' + esc(vol.type) : '—'}</td><td>${open ? `<span class="badge bad">${open}</span>` : '—'}</td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">Geen klanten</td></tr>'}</tbody></table>`;
    $$('[data-k]', app).forEach(el => el.onclick = () => location.hash = '#/klant/' + el.dataset.k);
  };
  $('#z').oninput = e => { ui.klantZoek = e.target.value; draw(); };
  draw();
}
function nieuwObject() { return { id: uid(), naam: 'Nieuw object', adres: '', plaats: '', vervaldatum: '', beheerder: {}, documenten: '', uitsluitingen: '', aandachtspunten: '', installatie: { systeem: S().systeemTypes[0] }, eenheden: standaardEenheden(db), matrix: [], beschikbaarheid: [] }; }
function viewKlant(id) {
  const k = klantById(id);
  if (!k) { location.hash = '#/klanten'; return; }
  const raps = db.rapporten.filter(r => r.klantId === k.id).sort((a, b) => b.datum.localeCompare(a.datum));
  const afs = db.afspraken.filter(a => a.klantId === k.id).sort((a, b) => b.datum.localeCompare(a.datum));
  app.innerHTML = `<div class="head"><a href="#/klanten" class="btn ghost sm">← Klanten</a><h1>${esc(k.naam)}</h1><div class="sp"></div>
    <button class="btn ghost" id="na">+ Afspraak</button><button class="btn ghost" id="nr">+ Rapport</button><button class="btn danger sm" id="del">Klant verwijderen</button></div>
  <div class="card"><h2>Klantgegevens (opdrachtgever)</h2><div class="grid">
    ${field('Bedrijfsnaam', 'naam')}${field('Klantnummer', 'klantnummer')}${field('Contactpersoon', 'contact')}${field('Telefoon', 'telefoon')}${field('E-mail', 'email', 'email')}
    ${field('Adres', 'adres')}${field('Postcode', 'postcode')}${field('Plaats', 'plaats')}${field('Contract / afspraken', 'contract')}
    ${field('Notities (toegang, veiligheid, bijzonderheden)', 'notities', 'textarea', 'wide')}</div></div>
  <div id="objs"></div>
  <button class="btn ghost" id="addobj" style="margin-bottom:18px">+ Object / VBB-installatie toevoegen</button>
  <div class="cols"><div class="card"><h2>Afspraken</h2>${afs.map(afspraakRegel).join('') || '<div class="empty">Geen afspraken</div>'}</div>
  <div class="card"><h2>Rapporten van onderhoud</h2>${raps.map(r => `<div class="list-item" style="cursor:pointer" data-r="${r.id}"><div class="grow"><b>${esc(r.nummer)}</b> — ${esc(r.onderhoudsType)}<div class="hint">${fmtD(r.datum)} · ${esc(r.monteur)} · ${esc(objById(k, r.objectId)?.naam || '')}</div></div>${statusBadge(r.status)}</div>`).join('') || '<div class="empty">Geen rapporten</div>'}</div></div>`;
  bind(app.querySelector('.card'), k, p => { if (p === 'naam') $('h1', app).textContent = k.naam; });
  const jaar = new Date().getFullYear();
  const drawObjs = () => {
    $('#objs').innerHTML = k.objecten.map((o, i) => { const vs = vervalStatus(todayIso(), o.vervaldatum); if (vs.cls === 'info') { vs.cls = 'ok'; vs.txt = 'Op schema'; } return `<div class="card" data-o="${i}"><h2>Object ${i + 1}: <span class="on">${esc(o.naam)}</span><span class="sp"></span><a class="btn sm" href="#/logboek/${o.id}">Logboek</a><button class="btn danger sm" data-odel>Object verwijderen</button></h2>
      <div class="grid">${field('Objectnaam', 'naam')}${field('Adres', 'adres')}${field('Plaats', 'plaats')}
        ${field('Vervaldatum jaarlijks onderhoud (TB 80 §7.2)', 'vervaldatum', 'date')}<label class="f">Status vervaldatum<div style="padding-top:7px"><span class="badge ${vs.cls}">${esc(vs.txt)}</span></div></label></div>
      <h3 style="margin-top:14px">Beheerder</h3><div class="grid">${field('Naam', 'beheerder.naam')}${field('Telefoon', 'beheerder.telefoon')}${field('E-mail', 'beheerder.email')}</div>
      <h3 style="margin-top:14px">VBB-installatie</h3><div class="grid">${instVelden('installatie.')}</div>
      <h3 style="margin-top:14px">Componenten <span class="hint">(alle componenten uit TB 80 Bijlage 3 — per stuk met referentie en locatie; bepalen de registratiebladen en matrixtaken van een nieuw rapport)</span></h3><div class="eh"></div>
      <details style="margin-top:14px"><summary><b>Standaardteksten rapport</b> <span class="hint">(punt 3, 4 en 5 — worden in elk nieuw rapport overgenomen)</span></summary><div class="grid g2" style="margin-top:10px">
        ${field('3 Documenten waarvolgens aangelegd (PvE, UPD, inspectieplan…)', 'documenten', 'textarea', 'wide')}${field('4 Uitsluitingen', 'uitsluitingen', 'textarea', 'wide')}${field('5 Specifieke onderhoudsaandachtspunten', 'aandachtspunten', 'textarea', 'wide')}</div></details>
      <details style="margin-top:14px"><summary><b>Onderhoudsmatrix (Deel B)</b> <span class="hint">— ${(o.matrix || []).filter(x => x.volgende && x.volgende < todayIso()).length} taak/taken vervallen</span></summary><div class="mx" style="margin-top:10px"></div></details>
      <div class="lb-strook"><div><b>Logboek &amp; installatiebeschikbaarheid (TB 80 §4.2)</b> <span class="hint bs"></span><div class="hint">${(o.beschikbaarheid || []).length} gebeurtenis(sen) · ${((o.logboek || {}).wekelijks || []).length} (twee)wekelijkse test(s) geregistreerd</div></div><span class="sp"></span><a class="btn ghost sm" href="#/logboek/${o.id}">Logboek openen</a><a class="btn ghost sm" href="#/logboekprint/${o.id}">Afdrukken</a></div>
      </div>`; }).join('');
    $$('[data-o]', app).forEach(el => {
      const o = k.objecten[+el.dataset.o];
      o.beschikbaarheid = o.beschikbaarheid || []; o.matrix = o.matrix || []; o.beheerder = o.beheerder || {};
      const bsTxt = () => { const b = beschikbaarheid(o, jaar); const eis = parseFloat(String(o.installatie.beschikbaarheidEis || '').replace(',', '.')); $('.bs', el).innerHTML = `${jaar}: <b style="color:${!isNaN(eis) && b.pct < eis ? 'var(--bad)' : 'var(--ok)'}">${b.pct.toFixed(3).replace('.', ',')}%</b> (Σ RTnb ${b.som.toFixed(1).replace('.', ',')} h${!isNaN(eis) ? ', eis ' + eis + '%' : ''})`; };
      bind(el, o, p => { if (p === 'naam') $('.on', el).textContent = o.naam; if (p === 'vervaldatum') drawObjs(); bsTxt(); });
      o.eenheden = o.eenheden || [];
      eenhedenEditor($('.eh', el), o.eenheden, { onChange: () => { o.matrix.splice(0, o.matrix.length, ...syncMatrix(db, o.matrix, o.eenheden)); save(); mxE.redraw(); } });
      const mxE = tableEditor($('.mx', el), o.matrix, [{ key: 'component', label: 'Component', type: 'ro', w: '270px' }, { key: 'taak', label: 'Taak', type: 'ro' }, { key: 'jaren', label: 'Freq. (jaar)', type: 'number', w: '80px' }, { key: 'laatst', label: 'Laatst', type: 'date', w: '150px' }, { key: 'volgende', label: 'Uiterlijk volgende', type: 'date', w: '150px' }],
        { fixed: true, empty: 'Geen meerjaarlijkse taken — voeg componenten toe', extraButtons: '<button class="btn sm ghost" data-mxs>↻ Opbouwen uit sjabloon</button>', rowClass: x => x.volgende && x.volgende < todayIso() ? 'rowbad' : '', onChange: (x, key) => { if (!x) return; if (key === 'laatst' || key === 'jaren') { x.volgende = addYears(x.laatst, Number(x.jaren)); save(); return true; } } });
      $('[data-mxs]', el).onclick = () => { if (confirm('Matrix bijwerken uit het sjabloon op basis van de componenten? Ingevulde data blijven behouden.')) { o.matrix = syncMatrix(db, o.matrix, o.eenheden); save(); drawObjs(); } };
      bsTxt();
      $('[data-odel]', el).onclick = () => { if (!confirmDel('Object "' + o.naam + '" verwijderen?')) return; k.objecten.splice(+el.dataset.o, 1); save(); drawObjs(); };
    });
  };
  drawObjs();
  $('#addobj').onclick = () => { const o = nieuwObject(); o.matrix = bouwMatrix(db, o.eenheden); k.objecten.push(o); save(); drawObjs(); };
  $('#na').onclick = () => { afspraakModal(); const s = $('[data-x=klantId]'); s.value = k.id; s.dispatchEvent(new Event('change')); };
  $('#nr').onclick = () => nieuwRapportModal({ klantId: k.id, objectId: k.objecten[0]?.id });
  $('#del').onclick = () => { if (!confirmDel(`Klant "${k.naam}" verwijderen? Afspraken (${afs.length}) en rapporten (${raps.length}) van deze klant worden ook verwijderd.`)) return; db.klanten.splice(db.klanten.indexOf(k), 1); db.afspraken = db.afspraken.filter(a => a.klantId !== k.id); db.rapporten = db.rapporten.filter(r => r.klantId !== k.id); save(); location.hash = '#/klanten'; };
  $$('[data-r]', app).forEach(el => el.onclick = () => location.hash = '#/rapport/' + el.dataset.r);
  $$('[data-a]', app).forEach(el => el.onclick = () => afspraakModal(el.dataset.a));
}

/* Keuze welke registratiebladen bij een onderhoudstype horen */
function typeBladenModal(t, klaar) {
  t.bladen = t.bladen || []; t.modus = t.modus || 'zonder';
  const groepen = {}; db.sjabloon.forEach(x => (groepen[x.groep || 'Overig'] = groepen[x.groep || 'Overig'] || []).push(x));
  const m = modal('Registratiebladen bij "' + esc(t.naam) + '"', `
    <div class="btn-row" style="margin-bottom:10px"><label class="chk"><input type="radio" name="md" value="alleen"${t.modus === 'alleen' ? ' checked' : ''}> <b>Alleen</b> de aangevinkte bladen (bv. alleen de dieselpompset)</label>
      <label class="chk"><input type="radio" name="md" value="zonder"${t.modus !== 'alleen' ? ' checked' : ''}> <b>Alle</b> bladen <b>behalve</b> de aangevinkte</label></div>
    <div class="kiesgrid">${Object.entries(groepen).map(([g, xs]) => `<div><b class="hint">${esc(g)}</b>${xs.map(x => `<label class="chk"><input type="checkbox" value="${esc(x.id)}"${t.bladen.includes(x.id) ? ' checked' : ''}> ${esc((x.nr ? x.nr + ' · ' : '') + (x.kort || x.titel))}</label>`).join('')}</div>`).join('')}</div>`,
    `<span class="sp"></span><button class="btn ghost" data-c>Annuleren</button><button class="btn" id="ok">Opslaan</button>`);
  $('[data-c]', m.el).onclick = m.close;
  $('#ok', m.el).onclick = () => { t.modus = $('input[name=md]:checked', m.el).value; t.bladen = $$('.kiesgrid input:checked', m.el).map(i => i.value); save(); m.close(); klaar && klaar(); };
}

/* ================= INSTELLINGEN ================= */
function viewInstellingen() {
  const tabs = [['bedrijf', 'Bedrijf & huisstijl'], ['rapport', 'Rapport'], ['sjabloon', 'Registratiebladen (Deel C)'], ['matrix', 'Onderhoudsmatrix (Deel B)'], ['lijsten', 'Keuzelijsten'], ['planning', 'Planning & monteurs'], ['data', 'Gegevens & back-up']];
  app.innerHTML = `<div class="head"><h1>Instellingen</h1></div>
  <div class="tabs">${tabs.map(([k, l]) => `<button data-t="${k}" class="${ui.instTab === k ? 'on' : ''}">${l}</button>`).join('')}</div><div id="tab"></div>`;
  $$('.tabs button', app).forEach(b => b.onclick = () => { ui.instTab = b.dataset.t; viewInstellingen(); });
  const t = $('#tab'), s = S();
  const compOpts = () => { const m = new Map(); db.sjabloon.filter(x => x.soort === 'component').forEach(x => compCodes(x.comp).forEach(c => { if (!m.has(c)) m.set(c, []); m.get(c).push(x.kort || x.titel); })); db.matrixTaken.concat(db.sjabloon.flatMap(x => x.items)).forEach(t => { if (t.comp && !m.has(t.comp)) m.set(t.comp, [t.comp]); }); return [{ v: '', l: 'Altijd' }, ...[...m].map(([c, n]) => ({ v: c, l: c + ' — ' + [...new Set(n)].slice(0, 3).join(', ') }))]; };
  if (ui.instTab === 'bedrijf') {
    t.innerHTML = `<div class="card"><h2>Bedrijfsgegevens</h2><div class="grid">
      ${field('Bedrijfsnaam', 'bedrijf.naam')}${field('Slogan / ondertitel', 'bedrijf.slogan')}${field('Adres', 'bedrijf.adres')}${field('Postcode', 'bedrijf.postcode')}${field('Plaats', 'bedrijf.plaats')}
      ${field('Telefoon', 'bedrijf.telefoon')}${field('E-mail', 'bedrijf.email')}${field('Website', 'bedrijf.website')}${field('KvK-nummer', 'bedrijf.kvk')}${field('BTW-nummer', 'bedrijf.btw')}${field('IBAN', 'bedrijf.iban')}
      <label class="chk"><input type="checkbox" data-f="bedrijf.gecertificeerd"> Gecertificeerd onderhoudsbedrijf (CCV-schema Onderhoud VBB-installaties)</label>
      ${field('Certificering (voettekst rapport)', 'bedrijf.certificering', 'text', 'wide')}</div></div>
      <div class="card"><h2>Huisstijl</h2><div class="grid">
        <label class="f">Huisstijlkleur<div class="btn-row"><input type="color" data-f="kleur"><button class="btn sm ghost" id="rk">Standaard donkerrood</button></div></label>
        <label class="f">Logo (PNG/JPG/SVG, op rapporten en in het menu)<input type="file" accept="image/*" id="logo"></label>
        <div>${s.bedrijf.logo ? `<img src="${s.bedrijf.logo}" style="max-height:60px;border:1px solid var(--line);border-radius:6px;padding:4px"><br><button class="btn sm danger" id="dl" style="margin-top:6px">Logo verwijderen</button>` : '<span class="hint">Geen logo — er wordt een standaard beeldmerk gebruikt.</span>'}</div>
        <label class="f">Standaard voorbladfoto logboek <span class="hint">(als een object geen eigen foto heeft)</span><input type="file" accept="image/*" id="lbf"></label>
        <div>${s.logboekFoto ? `<img src="${s.logboekFoto}" style="max-height:90px;border:1px solid var(--line);border-radius:6px"><br><button class="btn sm danger" id="dlbf" style="margin-top:6px">Foto verwijderen</button>` : '<span class="hint">Geen eigen standaardfoto — de meegeleverde foto wordt gebruikt (indien aanwezig).</span>'}</div>
      </div></div>`;
    bind(t, s, () => applyTheme());
    $('#rk').onclick = () => { s.kleur = '#8b1a1a'; save(); applyTheme(); viewInstellingen(); };
    $('#logo').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { s.bedrijf.logo = rd.result; save(); applyTheme(); viewInstellingen(); }; rd.readAsDataURL(f); };
    if ($('#dl')) $('#dl').onclick = () => { s.bedrijf.logo = ''; save(); applyTheme(); viewInstellingen(); };
    $('#lbf').onchange = e => { const f = e.target.files[0]; if (!f) return; leesFoto(f, url => { s.logboekFoto = url; save(); viewInstellingen(); }); };
    if ($('#dlbf')) $('#dlbf').onclick = () => { s.logboekFoto = ''; save(); viewInstellingen(); };
  }
  if (ui.instTab === 'rapport') {
    t.innerHTML = `<div class="card"><h2>Rapport van Onderhoud</h2><div class="grid g2">
      ${field('Titel', 'rapport.titel')}${field('Voorvoegsel unieke referentie (bijv. RvO → RvO-2026-001)', 'rapport.prefix')}
      ${field('Normreferentie', 'rapport.norm', 'text', 'wide')}
      ${field('11 Verklaring — gecertificeerd ({bedrijf} = bedrijfsnaam)', 'rapport.verklaringGecertificeerd', 'textarea', 'wide')}
      ${field('11 Verklaring — niet onder productcertificatie', 'rapport.verklaringNiet', 'textarea', 'wide')}
      ${field('Voettekst', 'rapport.voettekst', 'textarea', 'wide')}
      <label class="chk wide"><input type="checkbox" data-f="rapport.toonLegeItems"> Ook niet-ingevulde punten van Deel C in de PDF tonen</label></div></div>
      <div class="cols"><div class="card"><h2>3 Basisinformatie (standaardregels)</h2><div id="bi"></div></div><div class="card"><h2>6 Samenvatting — onderwerpen</h2><div id="sp"></div></div></div>`;
    bind(t, s);
    const bi = s.rapport.basisinfo.map(n => ({ tekst: n })), sp = s.rapport.samenvattingPunten.map(n => ({ tekst: n }));
    tableEditor($('#bi'), bi, [{ key: 'tekst', label: 'Basisinformatie' }], { move: true, onChange: () => { s.rapport.basisinfo = bi.map(x => x.tekst).filter(Boolean); save(); } });
    tableEditor($('#sp'), sp, [{ key: 'tekst', label: 'Onderwerp' }], { move: true, onChange: () => { s.rapport.samenvattingPunten = sp.map(x => x.tekst).filter(Boolean); save(); } });
  }
  if (ui.instTab === 'sjabloon') {
    const ints = s.intervallen.map(i => ({ v: i.code, l: i.code + ' — ' + i.naam }));
    const draw = () => {
      t.innerHTML = `<div class="notice">De registratiebladen zijn letterlijk overgenomen uit <b>TB 80-2025 Bijlage 3 (normatief) — Model rapport van onderhoud, Deel C</b>, aangevuld met de (twee)wekelijkse test (hoofdstuk 6/8). Per blad stel je in bij welk component het hoort; per punt de soort (controle of meting met vereiste/gemeten waarde) en het interval. Bijlage 3 staat uitbreiden toe. Wijzigingen gelden voor <i>nieuwe</i> rapporten.</div>
      <div class="btn-row" style="margin-bottom:14px"><button class="btn ghost" id="sadd">+ Registratieblad</button><button class="btn danger sm" id="sreset">TB 80-2025 sjabloon herstellen</button><input id="sz" placeholder="Zoek…" style="width:240px"></div>
      ${db.sjabloon.map((sec, i) => `<details class="card sj" data-sec="${i}" style="padding:12px 16px"><summary><b>${esc(sec.nr)} ${esc(sec.titel)}</b> <span class="hint">${esc(sec.groep || '')} · ${sec.items.length} punten · ${sec.soort === 'component' ? 'component (per stuk) · code ' + esc(sec.comp || '—') : sec.comp ? 'bij: ' + esc(sec.comp) : 'altijd'}</span></summary>
        <div class="grid" style="margin:12px 0"><label class="f">Nr.<input data-s="nr" value="${esc(sec.nr)}"></label><label class="f">Titel<input data-s="titel" value="${esc(sec.titel)}"></label><label class="f">Groep<input data-s="groep" value="${esc(sec.groep || '')}"></label>
          <label class="f">Soort<select data-s="soort">${opt([{ v: 'component', l: 'Component — per stuk selecteerbaar, eigen blad per stuk' }, { v: 'installatie', l: 'Installatiebreed — één blad per rapport' }], sec.soort || 'installatie')}</select></label><label class="f">Korte naam (referentie)<input data-s="kort" value="${esc(sec.kort || '')}"></label><label class="f">Componentcode(s) <span class="hint">(kommagescheiden; koppelt matrixtaken en punten)</span><input data-s="comp" value="${esc(sec.comp || '')}"></label>
          <label class="f wide">Notitie<input data-s="notitie" value="${esc(sec.notitie || '')}"></label></div>
        <div class="items"></div><div class="btn-row" style="margin-top:8px"><button class="ic" data-up>↑</button><button class="ic" data-down>↓</button><button class="btn danger sm" data-del>Registratieblad verwijderen</button></div></details>`).join('')}`;
      $$('[data-sec]', t).forEach(el => {
        const i = +el.dataset.sec, sec = db.sjabloon[i];
        let getekend = false;
        el.addEventListener('toggle', () => { if (el.open && !getekend) { getekend = true; tableEditor($('.items', el), sec.items, [{ key: 'nr', label: 'Nr.', w: '50px' }, { key: 'sub', label: 'Subkop', w: '170px' }, { key: 'tekst', label: 'Omschrijving', type: 'textarea' }, { key: 'soort', label: 'Soort', type: 'select', options: [{ v: 'c', l: 'Controle' }, { v: 'm', l: 'Meting/registratie' }], w: '150px' }, { key: 'kenmerk', label: 'Kenmerk (eenheid)', w: '110px', ph: 'bv. bar, °C, A' }, { key: 'interval', label: 'Interval', type: 'select', options: ints, w: '190px' }, { key: 'comp', label: 'Alleen bij', type: 'select', options: compOpts, w: '170px' }], { move: true, addLabel: 'Punt', newRow: () => ({ id: uid(), nr: '', sub: '', tekst: '', soort: 'c', kenmerk: '', interval: 'J', comp: '' }) }); } });
        $$('[data-s]', el).forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => { sec[inp.dataset.s] = inp.type === 'checkbox' ? inp.checked : inp.value; save(); }));
        $('[data-del]', el).onclick = () => { if (confirmDel('Registratieblad "' + sec.titel + '" uit het sjabloon verwijderen?')) { db.sjabloon.splice(i, 1); save(); draw(); } };
        $('[data-up]', el).onclick = () => { if (i > 0) { [db.sjabloon[i - 1], db.sjabloon[i]] = [db.sjabloon[i], db.sjabloon[i - 1]]; save(); draw(); } };
        $('[data-down]', el).onclick = () => { if (i < db.sjabloon.length - 1) { [db.sjabloon[i + 1], db.sjabloon[i]] = [db.sjabloon[i], db.sjabloon[i + 1]]; save(); draw(); } };
      });
      $('#sz').oninput = e => { const z = e.target.value.toLowerCase(); $$('[data-sec]', t).forEach(el => { const sec = db.sjabloon[+el.dataset.sec]; el.style.display = !z || JSON.stringify(sec).toLowerCase().includes(z) ? '' : 'none'; }); };
      $('#sadd').onclick = () => { db.sjabloon.push({ id: uid(), nr: '', titel: 'Nieuw registratieblad', kort: '', soort: 'component', groep: 'Eigen componenten', comp: '', notitie: '', items: [] }); save(); draw(); };
      $('#sreset').onclick = () => { if (confirm('Registratiebladen terugzetten naar TB 80-2025? Eigen wijzigingen in het sjabloon gaan verloren (bestaande rapporten blijven ongewijzigd).')) { db.sjabloon = standaardSjabloon(); save(); draw(); } };
    };
    draw();
  }
  if (ui.instTab === 'matrix') {
    t.innerHTML = `<div class="notice">Meerjaarlijkse taken uit <b>TB 80-2025 hoofdstuk 8</b> (kolom "meer jaarlijks"). Hieruit wordt per object de onderhoudsmatrix (Deel B) opgebouwd, gefilterd op de aanwezige componenten.</div>
      <div class="card"><div id="mt"></div><button class="btn danger sm" id="mreset" style="margin-top:10px">TB 80-2025 taken herstellen</button></div>`;
    tableEditor($('#mt'), db.matrixTaken, [{ key: 'component', label: 'Component', w: '220px' }, { key: 'taak', label: 'Taak', type: 'textarea' }, { key: 'jaren', label: 'Freq. (jaar)', type: 'number', w: '90px' }, { key: 'verwijzing', label: 'Verw.', w: '90px' }, { key: 'comp', label: 'Alleen bij', type: 'select', options: compOpts, w: '190px' }], { move: true, addLabel: 'Taak' });
    $('#mreset').onclick = () => { if (confirm('Meerjaarlijkse taken terugzetten naar TB 80-2025?')) { db.matrixTaken = standaardMatrixTaken(); save(); viewInstellingen(); } };
  }
  if (ui.instTab === 'lijsten') {
    t.innerHTML = `<div class="cols"><div>
      <div class="card"><h2>Onderhoudstypen</h2><p class="hint">Per type: de intervalcodes (W, J, MJ) en <b>welke registratiebladen/componenten</b> erin komen (bv. alleen de dieselpompset). Bij het aanmaken van een rapport worden de componenten van het object hiermee voorgeselecteerd. TB 80: (twee)wekelijkse taken worden ook bij het jaarlijks onderhoud uitgevoerd.</p><div id="ot"></div></div>
      <div class="card"><h2>Intervallen</h2><div id="iv"></div></div>
      </div><div>
      <div class="card"><h2>Gebreken (punt 7 en 8)</h2><p class="hint">Code W = punt 7 (kan wachten), code N = punt 8 (kan niet wachten).</p><div id="ct"></div></div>
      <div class="card"><h2>Eindoordelen</h2><div id="cc"></div></div>
      <div class="card"><h2>Systeemtypes</h2><div id="sy"></div></div></div></div>`;
    const otEd = tableEditor($('#ot'), s.onderhoudsTypen, [{ key: 'naam', label: 'Naam' }, { key: 'intervallen', label: 'Intervallen', w: '110px', ph: 'W,J,MJ' }, { key: 'omvang', label: 'Registratiebladen', type: 'ro', w: '220px' }], { move: true, addLabel: 'Onderhoudstype', newRow: () => ({ naam: 'Nieuw onderhoudstype', intervallen: 'J', modus: 'zonder', bladen: [] }) , onChange: row => { if (!row) setTimeout(otTeken, 0); } });
    const omvang = t => { const n = (t.bladen || []).map(b => bladKort(db, b)); return t.modus === 'alleen' ? 'Alleen: ' + (n.join(', ') || '—') : n.length ? 'Alles behalve: ' + n.join(', ') : 'Alle bladen'; };
    const otTeken = () => { s.onderhoudsTypen.forEach(t => { Object.defineProperty(t, 'omvang', { value: omvang(t), enumerable: false, configurable: true, writable: true }); }); otEd.redraw(); $$('#ot tbody tr', t).forEach(tr => { const td = tr.children[2]; if (td && tr.dataset.i !== undefined) td.insertAdjacentHTML('beforeend', ' <button class="btn sm ghost" data-kb>Kiezen…</button>'); }); };
    $('#ot').addEventListener('click', e => { const b = e.target.closest('[data-kb]'); if (!b) return; e.stopPropagation(); typeBladenModal(s.onderhoudsTypen[+b.closest('tr').dataset.i], otTeken); }, true);
    otTeken();
    tableEditor($('#iv'), s.intervallen, [{ key: 'code', label: 'Code', w: '80px' }, { key: 'naam', label: 'Omschrijving' }], { move: true, addLabel: 'Interval' });
    tableEditor($('#ct'), s.categorieen, [{ key: 'code', label: 'Code', w: '60px' }, { key: 'naam', label: 'Naam' }, { key: 'kort', label: 'Kort', w: '120px' }, { key: 'termijn', label: 'Std. termijn', w: '120px' }, { key: 'kleur', label: 'Kleur', type: 'color', w: '60px' }], { addLabel: 'Categorie' });
    tableEditor($('#cc'), s.conclusies, [{ key: 'naam', label: 'Eindoordeel', type: 'textarea' }, { key: 'kleur', label: 'Kleur', type: 'color', w: '60px' }], { move: true, addLabel: 'Eindoordeel' });
    const sy = s.systeemTypes.map(n => ({ naam: n }));
    tableEditor($('#sy'), sy, [{ key: 'naam', label: 'Systeemtype' }], { move: true, addLabel: 'Systeemtype', onChange: () => { s.systeemTypes = sy.map(x => x.naam).filter(Boolean); save(); } });
  }
  if (ui.instTab === 'planning') {
    t.innerHTML = `<div class="cols"><div><div class="card"><h2>Monteurs / onderhoudsdeskundigen</h2><div id="mo"></div></div><div class="card"><h2>Afspraakstatussen</h2><div id="as"></div></div></div>
      <div class="card"><h2>Soorten afspraken</h2><p class="hint">Tip: gebruik dezelfde naam als een onderhoudstype, dan wordt bij "rapport maken" automatisch het juiste type gekozen.</p><div id="at"></div></div></div>`;
    tableEditor($('#mo'), s.monteurs, [{ key: 'naam', label: 'Naam' }, { key: 'functie', label: 'Functie', w: '200px' }, { key: 'telefoon', label: 'Telefoon', w: '130px' }], { move: true, addLabel: 'Monteur' });
    tableEditor($('#at'), s.afspraakTypes, [{ key: 'naam', label: 'Naam' }, { key: 'kleur', label: 'Kleur', type: 'color', w: '60px' }], { move: true, addLabel: 'Soort afspraak' });
    const st = s.afspraakStatussen.map(n => ({ naam: n }));
    tableEditor($('#as'), st, [{ key: 'naam', label: 'Status' }], { move: true, addLabel: 'Status', onChange: () => { s.afspraakStatussen = st.map(x => x.naam).filter(Boolean); save(); } });
  }
  if (ui.instTab === 'data') {
    t.innerHTML = `<div class="card"><h2>Gegevens</h2>
      <p>Opslag: ${useServer ? '<b>lokaal bestand</b> <code>data/sprinklertechniek.json</code> (met automatische dagelijkse back-up in <code>data/backups</code>)' : '<b>browseropslag</b> (start <code>server.py</code> voor opslag in een bestand)'}.</p>
      <p class="hint">${db.klanten.length} klanten · ${db.afspraken.length} afspraken · ${db.rapporten.length} rapporten${db.archiefV1 ? ` · ${db.archiefV1.length} rapporten in archief (oude opzet)` : ''}</p>
      <div class="btn-row"><button class="btn" id="exp">⤓ Back-up downloaden (JSON)</button><label class="btn ghost">⤒ Back-up terugzetten<input type="file" accept=".json" id="imp" hidden></label></div></div>
      <div class="card"><h2>Opnieuw beginnen</h2><p class="hint">Gebruik dit om de voorbeelden te verwijderen zodra je met echte gegevens gaat werken.</p>
      <div class="btn-row"><button class="btn danger" id="leeg">Voorbeelden verwijderen (instellingen behouden)</button><button class="btn danger" id="vb">Voorbeeldgegevens opnieuw laden</button></div></div>`;
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' })); a.download = `sprinklertechniek-backup-${todayIso()}.json`; a.click(); };
    $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const d = JSON.parse(rd.result); if (!d.instellingen) throw 0; if (!confirm('Alle huidige gegevens vervangen door deze back-up?')) return; db = d; if ((db.versie || 1) < 2) migreerNaarV2(); if ((db.versie || 1) < 3) migreerNaarV3(); if ((db.versie || 1) < 4) migreerNaarV4(); migrate(); save(true); applyTheme(); toast('Back-up teruggezet'); viewInstellingen(); } catch { alert('Dit is geen geldig back-upbestand.'); } }; rd.readAsText(f); };
    $('#leeg').onclick = () => { if (confirm('Alle klanten, afspraken en rapporten verwijderen? Instellingen en sjablonen blijven behouden.')) { db.klanten = []; db.afspraken = []; db.rapporten = []; save(true); viewInstellingen(); } };
    $('#vb').onclick = () => { if (confirm('Alle gegevens én instellingen vervangen door de voorbeeldgegevens?')) { db = voorbeeldData(); save(true); applyTheme(); viewInstellingen(); } };
  }
}

/* ---------------- start ---------------- */
load().then(() => { applyTheme(); if (!location.hash) location.hash = '#/dashboard'; else render(); });
