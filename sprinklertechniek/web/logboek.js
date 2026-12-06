/* Logboek VBB-installatie per object — opzet volgens TB 80-2025 Bijlage 1 (model logboek).
   Scherm om te bewerken (#/logboek/<objectId>) en afdrukversie (#/logboekprint/<objectId>). */
'use strict';

const STANDAARD_FOTO = 'img/sprinklerruimte.jpg';
const CONTACTEN = [['eigenaar', 'Eigenaar'], ['gebruiker', 'Gebruiker'], ['beheerder', 'Beheerder'], ['beheerderBackup', 'Beheerder - backup'], ['installateur', 'Installatiebedrijf'], ['onderhouder', 'Onderhoudsbedrijf']];

function zoekObject(id) {
  for (const k of db.klanten) { const o = k.objecten.find(x => x.id === id); if (o) return { k, o }; }
  return {};
}
const contactVan = (o, sleutel) => sleutel === 'beheerder' ? o.beheerder : o.logboek.contacten[sleutel];
const getal = v => Number(String(v ?? '').replace(',', '.')) || 0;
const nl = (n, d = 1) => Number(n).toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
const fotoVan = o => o.logboek.foto || S().logboekFoto || STANDAARD_FOTO;

/* Rnb en RTnb per gebeurtenis, en totalen per jaar (TB 80 §4.2) */
function lbRegel(o, e) {
  const tot = getal(o.installatie.aantalSprinklers), T = getal(e.uren), n = getal(e.sprinklers);
  const R = T ? (tot ? Math.min(1, n / tot) : (n ? 1 : 0)) : 0;
  return { T, R, RT: R * T };
}
function lbJaar(o, jaar) {
  const b = beschikbaarheid(o, jaar);
  const regels = o.beschikbaarheid.filter(e => (e.datum || '').startsWith(String(jaar)));
  const lang = regels.filter(e => getal(e.uren) > 144);
  return { ...b, regels, lang };
}

/* Tijdsduur uit begin- en eindtijd (over middernacht: volgende dag) */
function lbDuur(begin, einde) {
  const m = t => { const [h, mi] = String(t).split(':').map(Number); return h * 60 + (mi || 0); };
  if (!begin || !einde) return '';
  let d = m(einde) - m(begin); if (d <= 0) d += 1440;
  return Math.round(d / 60 * 100) / 100;
}

/* Foto verkleinen tot max. 1800 px en opslaan als JPEG */
function leesFoto(file, klaar) {
  const rd = new FileReader();
  rd.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 1800, f = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      klaar(c.toDataURL('image/jpeg', 0.86));
    };
    img.src = rd.result;
  };
  rd.readAsDataURL(file);
}

/* ================= LOGBOEK — BEWERKEN ================= */
function viewLogboek(id) {
  const { k, o } = zoekObject(id);
  if (!o) { app.innerHTML = '<div class="card">Object niet gevonden. <a href="#/klanten">Terug</a></div>'; return; }
  zorgLogboek(db, k, o);
  const lb = o.logboek;
  o.beschikbaarheid.sort((a, b) => (a.datum + a.begin).localeCompare(b.datum + b.begin));
  ui.lbJaar = ui.lbJaar || new Date().getFullYear();
  const jaren = [...new Set([new Date().getFullYear(), ...o.beschikbaarheid.map(e => +String(e.datum).slice(0, 4)).filter(Boolean)])].sort((a, b) => b - a);
  const raps = db.rapporten.filter(r => r.objectId === o.id).sort((a, b) => a.datum.localeCompare(b.datum));
  const contactVelden = ([sl, titel]) => { const p = sl === 'beheerder' ? 'beheerder.' : `logboek.contacten.${sl}.`; return `<div class="lb-contact"><h3>${titel}</h3>${field('Naam', p + 'naam')}${field('Telefoon', p + 'telefoon')}${field('Telefoon buiten werktijd', p + 'telefoonBuiten')}${field('E-mail', p + 'email')}</div>`; };

  app.innerHTML = `
  <div class="sticky-actions"><div class="head" style="margin:0">
    <a href="#/klant/${k.id}" class="btn ghost sm">← ${esc(k.naam)}</a>
    <div><h1>Logboek VBB-installatie</h1><div class="sub">${esc(o.naam)} · ${esc(o.adres || '')} ${esc(o.plaats || '')}</div></div>
    <div class="sp"></div><a class="btn" href="#/logboekprint/${o.id}">⎙ Afdrukken / PDF</a></div>
    <div class="jump"><a data-j="lb-voor">Voorblad</a><a data-j="lb-12">1.2 Contactgegevens</a><a data-j="lb-13">1.3 Beschikbaarheid</a><a data-j="lb-21">2.1 Logboekformulier</a><a data-j="lb-22">2.2 Matrix</a><a data-j="lb-23">2.3 (Twee)wekelijkse test</a><a data-j="lb-24">2.4 Onderhoud</a><a data-j="lb-25">2.5 Inspectie</a><a data-j="lb-26">2.6 Afwijkingen</a></div></div>

  <div class="card" id="lb-voor"><h2>Voorblad</h2>
    <div class="lb-voor">
      <div class="lb-fotovak"><img id="lbfoto" src="${esc(fotoVan(o))}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'lb-geenfoto',textContent:'Nog geen foto — kies een eigen foto'}))"></div>
      <div>
        <p class="hint" style="margin-top:0">Op het voorblad komt een foto van de sprinklerruimte of het kleppenstation. Gebruik bij voorkeur een eigen foto van dit object (liggend formaat).</p>
        <div class="btn-row"><label class="btn ghost sm" style="cursor:pointer">Eigen foto kiezen…<input type="file" id="lbfile" accept="image/*" hidden></label>
          ${lb.foto ? '<button class="btn ghost sm" id="lbstd">Standaardfoto gebruiken</button>' : ''}</div>
        <div class="grid g2" style="margin-top:12px">${field('Fotobijschrift / bron (optioneel)', 'logboek.fotoBron')}${field('Objectnaam op voorblad', 'naam')}</div>
      </div></div></div>

  <div class="card" id="lb-12"><h2>1.2 Object- en contactgegevens</h2>
    <h3>Adresgegevens van de installatie</h3><div class="grid g2">${field('Straat en nummer', 'adres')}${field('Postcode en plaats', 'plaats')}</div>
    <div class="lb-contacten">${CONTACTEN.map(contactVelden).join('')}</div></div>

  <div class="card" id="lb-13"><h2>1.3 Installatiebeschikbaarheid</h2>
    <div class="grid">${field('Vereiste installatiebeschikbaarheid (%)', 'installatie.beschikbaarheidEis')}${field('Totaal aantal aangesloten sprinklers', 'installatie.aantalSprinklers', 'number')}
      <label class="f">Jaar<select id="lbjaar">${opt(jaren, ui.lbJaar)}</select></label></div>
    <div id="lbsom" class="lb-som"></div>
    <p class="hint">TB 80 §4.2: beschikbaarheid = (H − Σ Rnb × Tnb) / H × 100%, met H = 8760 uur (8784 in een schrikkeljaar). Rnb = aantal sprinklers buiten bedrijf / totaal aangesloten sprinklers.</p></div>

  <div class="card" id="lb-21"><h2>2.1 Logboekformulier <span class="hint">— alle gebeurtenissen in chronologische volgorde</span><span class="sp"></span><button class="btn sm ghost" id="lbsort">Sorteren op datum</button></h2>
    <p class="hint" style="margin-top:-6px">Vul begin- en eindtijd in, dan wordt Tnb berekend (Tnb mag je ook zelf invullen, bijv. bij meerdere dagen). Afgeronde onderhoudsrapporten worden automatisch genoteerd. Gegevens niet verwijderen of ongecontroleerd wijzigen (TB 80 §5.7).</p>
    <div id="lb21"></div></div>

  <div class="card" id="lb-22"><h2>2.2 Beheer- en onderhoudsschema / matrix</h2>
    <p class="hint" style="margin-top:-6px">Overgenomen van het object (componenten en meerjaarlijkse taken). Wijzigen doe je bij <a href="#/klant/${k.id}">de klant › object</a>.</p>
    <div id="lb22"></div></div>

  <div class="card" id="lb-23"><h2>2.3 Rapportages (twee)wekelijkse test</h2><div id="lb23"></div></div>

  <div class="card" id="lb-24"><h2>2.4 Rapportages van het onderhoud (preventief en correctief)</h2>
    <h3>Rapporten van onderhoud uit deze app</h3>
    <table class="tbl"><thead><tr><th>Rapport</th><th>Datum</th><th>Soort onderhoud</th><th>Uitgevoerd door</th><th>Status</th><th>Open gebreken</th></tr></thead><tbody>
    ${raps.map(r => `<tr><td><a href="#/rapport/${r.id}"><b>${esc(r.nummer)}</b></a></td><td>${fmtD(r.datum)}</td><td>${esc(r.onderhoudsType)}</td><td>${esc(r.monteur)}</td><td>${statusBadge(r.status)}</td><td>${(r.gebreken || []).filter(g => !g.hersteld).length || '—'}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Nog geen rapporten</td></tr>'}</tbody></table>
    <h3 style="margin-top:14px">Overige rapportages <span class="hint">(onderaannemers, pompleverancier, laboratorium, correctief onderhoud door derden)</span></h3><div id="lb24"></div></div>

  <div class="card" id="lb-25"><h2>2.5 Rapportages van de inspectie-instelling</h2><div id="lb25"></div></div>
  <div class="card" id="lb-26"><h2>2.6 Onderbouwingen van afwijkingen</h2><p class="hint" style="margin-top:-6px">Bijv. afwijkingen van het basisontwerp die door brandweer of verzekeraar zijn geaccepteerd.</p><div id="lb26"></div></div>`;

  bind(app, o, p => { if (p === 'installatie.aantalSprinklers' || p === 'installatie.beschikbaarheidEis') { som(); ed21.redraw(); } });
  $$('.jump a', app).forEach(a => a.onclick = () => $('#' + a.dataset.j).scrollIntoView({ behavior: 'smooth', block: 'start' }));

  const som = () => {
    const j = lbJaar(o, ui.lbJaar), eis = getal(o.installatie.beschikbaarheidEis);
    const ok = !eis || j.pct >= eis;
    $('#lbsom').innerHTML = `
      <div><span>Totaal niet beschikbaar ${ui.lbJaar}</span><b>${nl(j.som, 2)} uur</b></div>
      <div><span>Geregistreerde systeembeschikbaarheid</span><b style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${nl(j.pct, 3)}%</b></div>
      <div><span>Minimaal vereiste systeembeschikbaarheid</span><b>${eis ? nl(eis, 1) + '%' : '—'}</b></div>
      <div><span>Onderdelen langer dan 144 uur buiten bedrijf?</span><b style="color:${j.lang.length ? 'var(--bad)' : 'var(--ok)'}">${j.lang.length ? 'Ja (' + j.lang.length + '×)' : 'Nee'}</b></div>`;
  };
  $('#lbjaar').onchange = e => { ui.lbJaar = +e.target.value; som(); };
  som();

  const ed21 = tableEditor($('#lb21'), o.beschikbaarheid, [
    { key: 'datum', label: 'Datum', type: 'date', w: '140px' }, { key: 'begin', label: 'Tijd begin', type: 'time', w: '100px' }, { key: 'einde', label: 'Tijd einde', type: 'time', w: '100px' },
    { key: 'uren', label: 'Tnb (uren)', type: 'number', w: '82px' }, { key: 'sprinklers', label: 'Sprinklers buiten bedrijf', type: 'number', w: '96px' },
    { key: 'rnb', label: 'Rnb', type: 'ro', w: '62px' }, { key: 'rtnb', label: 'RTnb (uren)', type: 'ro', w: '72px' },
    { key: 'soort', label: 'Soort', type: 'select', options: () => S().logboekSoorten, w: '150px' },
    { key: 'omschrijving', label: 'Omschrijving', type: 'textarea' }, { key: 'door', label: 'Door', w: '130px' }],
    { addLabel: 'Gebeurtenis', empty: 'Nog geen gebeurtenissen', rowClass: e => getal(e.uren) > 144 ? 'rowbad' : '',
      newRow: () => ({ id: uid(), datum: todayIso(), begin: '', einde: '', uren: '', sprinklers: '', soort: 'Overig', omschrijving: '', door: '', rapportId: '' }),
      onChange: (e, key) => { if (e && (key === 'begin' || key === 'einde')) { const d = lbDuur(e.begin, e.einde); if (d !== '') e.uren = d; } zetRT(); som(); return e && ['begin', 'einde', 'uren', 'sprinklers'].includes(key); } });
  const zetRT = () => o.beschikbaarheid.forEach(e => { const x = lbRegel(o, e); Object.defineProperty(e, 'rnb', { value: x.T ? nl(x.R, 3) : '', enumerable: false, configurable: true, writable: true }); Object.defineProperty(e, 'rtnb', { value: x.T ? nl(x.RT, 2) : '', enumerable: false, configurable: true, writable: true }); });
  const oudRedraw = ed21.redraw; ed21.redraw = () => { zetRT(); oudRedraw(); };
  ed21.redraw();
  $('#lbsort').onclick = () => { o.beschikbaarheid.sort((a, b) => (a.datum + a.begin).localeCompare(b.datum + b.begin)); save(); ed21.redraw(); };

  $('#lb22').innerHTML = `<table class="tbl"><thead><tr><th>Component</th><th>Taak</th><th style="width:80px">Freq.</th><th style="width:120px">Laatst</th><th style="width:130px">Uiterlijk volgende</th></tr></thead><tbody>
    ${(o.matrix || []).map(x => `<tr class="${x.volgende && x.volgende < todayIso() ? 'rowbad' : ''}"><td>${esc(x.component)}</td><td>${esc(x.taak)}</td><td>${esc(String(x.jaren).replace('.', ','))} jaar</td><td>${fmtD(x.laatst)}</td><td>${fmtD(x.volgende)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Geen meerjaarlijkse taken</td></tr>'}</tbody></table>`;

  tableEditor($('#lb23'), lb.wekelijks, [{ key: 'datum', label: 'Datum', type: 'date', w: '150px' }, { key: 'door', label: 'Uitgevoerd door', w: '200px' }, { key: 'resultaat', label: 'Resultaat', type: 'select', options: ['In orde', 'Afwijking'], w: '130px' }, { key: 'bijzonderheden', label: 'Bijzonderheden / genomen maatregelen', type: 'textarea' }],
    { addLabel: 'Test', empty: 'Nog geen tests geregistreerd', rowClass: x => x.resultaat === 'Afwijking' ? 'rowbad' : '', onChange: (x, key) => key === 'resultaat',
      newRow: () => ({ id: uid(), datum: todayIso(), door: (lb.wekelijks[lb.wekelijks.length - 1] || {}).door || '', resultaat: 'In orde', bijzonderheden: '' }) });
  tableEditor($('#lb24'), lb.extern, [{ key: 'datum', label: 'Datum', type: 'date', w: '150px' }, { key: 'bedrijf', label: 'Bedrijf', w: '220px' }, { key: 'omschrijving', label: 'Omschrijving', type: 'textarea' }, { key: 'rapportnummer', label: 'Rapportnummer', w: '150px' }],
    { addLabel: 'Rapportage', empty: 'Geen overige rapportages', newRow: () => ({ id: uid(), datum: todayIso(), bedrijf: '', omschrijving: '', rapportnummer: '' }) });
  tableEditor($('#lb25'), lb.inspecties, [{ key: 'datum', label: 'Datum', type: 'date', w: '150px' }, { key: 'instelling', label: 'Inspectie-instelling', w: '180px' }, { key: 'rapportnummer', label: 'Rapportnummer', w: '150px' }, { key: 'resultaat', label: 'Resultaat', type: 'select', options: ['Goedgekeurd', 'Met tekortkomingen', 'Afgekeurd'], w: '170px' }, { key: 'opmerking', label: 'Opmerking', type: 'textarea' }],
    { addLabel: 'Inspectie', empty: 'Nog geen inspecties', newRow: () => ({ id: uid(), datum: todayIso(), instelling: o.installatie.inspectie || '', rapportnummer: '', resultaat: 'Goedgekeurd', opmerking: '' }) });
  tableEditor($('#lb26'), lb.afwijkingen, [{ key: 'datum', label: 'Datum', type: 'date', w: '150px' }, { key: 'afwijking', label: 'Afwijking', type: 'textarea' }, { key: 'onderbouwing', label: 'Onderbouwing', type: 'textarea' }, { key: 'akkoord', label: 'Akkoord door', w: '200px' }],
    { addLabel: 'Afwijking', empty: 'Geen afwijkingen', newRow: () => ({ id: uid(), datum: todayIso(), afwijking: '', onderbouwing: '', akkoord: '' }) });

  $('#lbfile').onchange = e => { const f = e.target.files[0]; if (!f) return; leesFoto(f, url => { lb.foto = url; save(); toast('Foto opgeslagen'); viewLogboek(id); }); };
  $('#lbstd') && ($('#lbstd').onclick = () => { lb.foto = ''; save(); viewLogboek(id); });
  save();
}

/* ================= LOGBOEK — AFDRUKKEN ================= */
function viewLogboekPrint(id) {
  const { k, o } = zoekObject(id);
  if (!o) { location.hash = '#/klanten'; return; }
  zorgLogboek(db, k, o);
  const lb = o.logboek, b = S().bedrijf, inst = o.installatie || {};
  ui.lbJaar = ui.lbJaar || new Date().getFullYear();
  ui.lbLeeg = ui.lbLeeg ?? true;
  const jaar = ui.lbJaar, J = lbJaar(o, jaar), eis = getal(inst.beschikbaarheidEis);
  const ev = o.beschikbaarheid.slice().sort((a, b) => (a.datum + a.begin).localeCompare(b.datum + b.begin));
  const leeg = (n, cols) => ui.lbLeeg ? Array.from({ length: Math.max(0, n) }, () => `<tr class="leeg">${'<td></td>'.repeat(cols)}</tr>`).join('') : '';
  const d = s => s ? fmtD(s, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
  const raps = db.rapporten.filter(r => r.objectId === o.id).sort((a, b) => a.datum.localeCompare(b.datum));
  const wekelijks = [...lb.wekelijks.map(w => ({ ...w })), ...raps.filter(r => /wekelijks/i.test(r.onderhoudsType)).map(r => ({ datum: r.datum, door: r.monteur, resultaat: (r.checklist || []).some(s => s.items.some(i => i.status === 'afw')) ? 'Afwijking' : 'In orde', bijzonderheden: 'Rapport ' + r.nummer }))].sort((a, b) => a.datum.localeCompare(b.datum));
  const foto = fotoVan(o);
  const kop = (nr, titel) => `<div class="lb-kop"><span>${nr}</span>${titel}</div>`;
  const voet = `<div class="lb-voet"><span>Logboek VBB-installatie · ${esc(o.naam)}</span><span>${esc(b.naam)}</span></div>`;
  const contactBlok = ([sl, titel]) => { const c = contactVan(o, sl) || {}; return `<table class="lb-ct"><tr><th colspan="2">${titel}</th></tr><tr><td>Naam</td><td>${esc(c.naam)}</td></tr><tr><td>Telefoon</td><td>${esc(c.telefoon)}</td></tr><tr><td>Telefoon buiten werktijd</td><td>${esc(c.telefoonBuiten)}</td></tr><tr><td>E-mail</td><td>${esc(c.email)}</td></tr></table>`; };

  const voorblad = `
  <section class="lb-cover">
    <div class="lb-cover-foto"><img src="${esc(foto)}" alt="" onerror="this.parentElement.remove()"></div>
    <div class="lb-cover-tekst">
      <div class="lb-cover-label">Logboek</div>
      <h1>VBB-installatie</h1>
      <div class="lb-cover-obj">${esc(o.naam)}</div>
      <div class="lb-cover-adres">${esc(o.adres || '')}${o.plaats ? ', ' + esc(o.plaats) : ''}</div>
      <table class="lb-cover-gegevens">
        <tr><td>Eigenaar</td><td>${esc(lb.contacten.eigenaar.naam)}</td></tr>
        <tr><td>Beheerder</td><td>${esc(o.beheerder.naam)}${o.beheerder.telefoon ? ' · ' + esc(o.beheerder.telefoon) : ''}</td></tr>
        <tr><td>Systeem</td><td>${esc(inst.systeem || '')}${inst.aantalSprinklers ? ' · ' + esc(inst.aantalSprinklers) + ' sprinklers' : ''}</td></tr>
        <tr><td>Certificaat</td><td>${esc(inst.certificaat || '—')}${inst.inspectie ? ' · ' + esc(inst.inspectie) : ''}</td></tr>
        <tr><td>Onderhoud</td><td>${esc(lb.contacten.onderhouder.naam || b.naam)}</td></tr>
      </table>
      <div class="lb-cover-onder">
        <div>Bewaren in de pompkamer, in de nabijheid van de installatie.<br>Opgesteld volgens TB 80-2025, Bijlage 1 (model logboek).</div>
        <div class="lb-cover-logo">${b.logo ? `<img src="${b.logo}" alt="">` : `${logoSVG(S().kleur, 26)}<span>${esc(b.naam)}</span>`}</div>
      </div>
      ${lb.fotoBron ? `<div class="lb-cover-bron">${esc(lb.fotoBron)}</div>` : ''}
    </div>
  </section>`;

  const inhoud = `
  <section class="doc lb-doc">
    <div class="lb-paginakop"><span>Logboek VBB-installatie</span><span>${esc(o.naam)}</span></div>
    <div class="lb-h">Inhoud</div>
    <ol class="lb-inhoud">
      <li><b>1. Informatie</b><ol><li>1.1 Doel van het logboek</li><li>1.2 Object- en contactgegevens</li><li>1.3 Installatiebeschikbaarheid</li></ol></li>
      <li><b>2. Registraties</b><ol><li>2.1 Logboekformulieren</li><li>2.2 Beheer en onderhoudsschema / matrix</li><li>2.3 Rapportages (twee)wekelijkse test</li><li>2.4 Rapportages van het onderhoud (preventief en correctief)</li><li>2.5 Rapportages van de inspectie-instelling</li><li>2.6 Onderbouwingen van afwijkingen</li></ol></li>
    </ol>
    ${kop('1.1', 'Doel van het logboek')}
    <p>In het logboek moeten alle gebeurtenissen die betrekking hebben op de installatie zonder uitzondering chronologisch worden vermeld. Ook rapportages moeten volledig in deze map worden opgenomen. Het logboek mag als elektronisch logboek worden uitgevoerd mits aan alle eisen wordt voldaan. Van het digitale bestand moet een actuele back-up aanwezig zijn.</p>
    <p>De beheerder is ervoor verantwoordelijk dat het logboek aanwezig en actueel is. Het logboek moet toegankelijk zijn voor de onderhouder en in de nabijheid van de installatie, bij voorkeur in de pompkamer. De vastleggingen moeten waarheidsgetrouw zijn; gegevens mogen niet worden verwijderd of ongecontroleerd gemuteerd (TB 80 §5.7).</p>
    ${kop('1.2', 'Object- en contactgegevens')}
    <table class="lb-adres"><tr><td>Straat en nummer</td><td>${esc(o.adres || '')}</td></tr><tr><td>Postcode en plaats</td><td>${esc(o.plaats || '')}</td></tr></table>
    <div class="lb-ct-grid">${CONTACTEN.map(contactBlok).join('')}</div>
    ${kop('1.3', 'Installatiebeschikbaarheid')}
    <p>De vereiste installatiebeschikbaarheid voor deze installatie bedraagt <b class="lb-invul">${eis ? nl(eis, 1) : '……'}</b> %.</p>
    <p>Een VBB-installatie moet gedurende een vooraf gedefinieerde tijd, uitgedrukt in een percentage beschikbaarheid, in staat zijn om te functioneren. Het is voor de berekeningsmethodiek van de installatiebeschikbaarheid belangrijk dat rekening wordt gehouden met de soort storing respectievelijk handelingen aan de VBB-installatie en de impact die deze hebben op de functionaliteit. De totale uitval van de watervoorziening heeft een andere impact dan de uitval van een sectie (alarmklep).</p>
    <p class="lb-klein">Berekening (TB 80 §4.2): beschikbaarheid = (H − Σ R<sub>nb</sub> × T<sub>nb</sub>) / H × 100%, met H = ${J.H} uur in ${jaar}. R<sub>nb</sub> = aantal sprinklers buiten bedrijf / totaal aantal aangesloten sprinklers (${esc(inst.aantalSprinklers || '…')}).</p>
    ${voet}
  </section>`;

  const formulier = `
  <section class="doc lb-doc lb-land">
    <div class="lb-paginakop"><span>Logboek VBB-installatie</span><span>${esc(o.naam)}</span></div>
    <div class="lb-formkop"><b>2.1 LOGBOEK</b><span>Totaal aantal aangesloten sprinklers: <b>${esc(inst.aantalSprinklers || '')}</b></span><span>Jaar: <b>${jaar}</b></span></div>
    <table class="lb-form"><thead><tr><th style="width:9%">Datum</th><th style="width:6%">Tijd<br>begin</th><th style="width:6%">Tijd<br>einde</th><th style="width:7%">T<sub>nb</sub><br>(uren)</th><th style="width:8%">Aantal sprinklers buiten bedrijf</th><th style="width:6%">R<sub>nb</sub></th><th style="width:7%">RT<sub>nb</sub><br>(uren)</th><th>Omschrijving</th><th style="width:12%">Paraaf / door</th></tr></thead><tbody>
    ${ev.map(e => { const x = lbRegel(o, e); return `<tr${x.T > 144 ? ' class="lb-rood"' : ''}><td>${d(e.datum)}</td><td>${esc(e.begin)}</td><td>${esc(e.einde)}</td><td class="r">${x.T ? nl(x.T, 2) : ''}</td><td class="r">${esc(e.sprinklers)}</td><td class="r">${x.T ? nl(x.R, 3) : ''}</td><td class="r">${x.T ? nl(x.RT, 2) : ''}</td><td>${e.soort && e.soort !== 'Overig' ? `<b>${esc(e.soort)}</b> — ` : ''}${esc(e.omschrijving)}</td><td>${esc(e.door)}</td></tr>`; }).join('')}
    ${leeg(16 - ev.length, 9)}</tbody></table>
    <table class="lb-totaal">
      <tr><td>Totaal niet beschikbaar in ${jaar} (h)</td><td>${nl(J.som, 2)}</td></tr>
      <tr><td>Geregistreerde systeembeschikbaarheid (%)</td><td>${nl(J.pct, 3)}</td></tr>
      <tr><td>Minimaal vereiste systeembeschikbaarheid (%)</td><td>${eis ? nl(eis, 1) : ''}</td></tr>
      <tr><td>Zijn onderdelen langer dan 144 h buiten bedrijf geweest (T<sub>nb</sub> groter dan 144 h per gebeurtenis)?</td><td>${J.lang.length ? 'Ja' : 'Nee'}</td></tr>
    </table>
    ${voet}
  </section>`;

  const registraties = `
  <section class="doc lb-doc">
    <div class="lb-paginakop"><span>Logboek VBB-installatie</span><span>${esc(o.naam)}</span></div>
    ${kop('2.2', 'Beheer en onderhoudsschema / matrix')}
    ${(o.eenheden || []).length ? `<p class="lb-klein" style="margin-bottom:4px">Componentenoverzicht (${o.eenheden.length})</p><table class="lb-tab"><thead><tr><th style="width:30%">Component</th><th style="width:25%">Referentie</th><th>Locatie</th><th style="width:18%">Type</th></tr></thead><tbody>${o.eenheden.map(e => `<tr><td>${esc(bladKort(db, e.blad))}</td><td>${esc(e.ref)}</td><td>${esc(e.locatie)}</td><td>${esc(e.type)}</td></tr>`).join('')}</tbody></table>` : ''}
    <p class="lb-klein" style="margin:10px 0 4px">Meerjaarlijkse taken (onderhoudsmatrix)</p>
    <table class="lb-tab"><thead><tr><th style="width:30%">Component</th><th>Taak</th><th style="width:8%">Freq. (jaar)</th><th style="width:12%">Laatst</th><th style="width:12%">Uiterlijk volgende</th></tr></thead><tbody>
    ${(o.matrix || []).map(x => `<tr><td>${esc(x.component)}</td><td>${esc(x.taak)}</td><td class="r">${esc(String(x.jaren).replace('.', ','))}</td><td>${d(x.laatst)}</td><td>${d(x.volgende)}</td></tr>`).join('') || '<tr><td colspan="5">Geen meerjaarlijkse taken.</td></tr>'}</tbody></table>
    ${kop('2.3', 'Rapportages (twee)wekelijkse test')}
    <table class="lb-tab"><thead><tr><th style="width:12%">Datum</th><th style="width:20%">Uitgevoerd door</th><th style="width:11%">Resultaat</th><th>Bijzonderheden / genomen maatregelen</th><th style="width:10%">Paraaf</th></tr></thead><tbody>
    ${wekelijks.map(w => `<tr${w.resultaat === 'Afwijking' ? ' class="lb-rood"' : ''}><td>${d(w.datum)}</td><td>${esc(w.door)}</td><td>${esc(w.resultaat)}</td><td>${esc(w.bijzonderheden)}</td><td></td></tr>`).join('')}${leeg(12 - wekelijks.length, 5)}</tbody></table>
    ${kop('2.4', 'Rapportages van het onderhoud (preventief en correctief)')}
    <table class="lb-tab"><thead><tr><th style="width:12%">Datum</th><th style="width:22%">Bedrijf</th><th>Omschrijving</th><th style="width:16%">Rapportnummer</th></tr></thead><tbody>
    ${[...raps.map(r => ({ datum: r.datum, bedrijf: b.naam, omschrijving: r.onderhoudsType + (r.status !== 'Definitief' ? ' (concept)' : '') + ((r.gebreken || []).filter(g => !g.hersteld).length ? ` — ${r.gebreken.filter(g => !g.hersteld).length} open gebrek(en)` : ''), rapportnummer: r.nummer })), ...lb.extern].sort((a, b) => a.datum.localeCompare(b.datum)).map(x => `<tr><td>${d(x.datum)}</td><td>${esc(x.bedrijf)}</td><td>${esc(x.omschrijving)}</td><td>${esc(x.rapportnummer)}</td></tr>`).join('')}${leeg(4, 4)}</tbody></table>
    <p class="lb-klein">De rapporten van onderhoud worden achter dit tabblad in het logboek gearchiveerd (TB 80 §7.8.2).</p>
    ${kop('2.5', 'Rapportages van de inspectie-instelling')}
    <table class="lb-tab"><thead><tr><th style="width:12%">Datum</th><th style="width:20%">Inspectie-instelling</th><th style="width:16%">Rapportnummer</th><th style="width:16%">Resultaat</th><th>Opmerking</th></tr></thead><tbody>
    ${lb.inspecties.map(x => `<tr><td>${d(x.datum)}</td><td>${esc(x.instelling)}</td><td>${esc(x.rapportnummer)}</td><td>${esc(x.resultaat)}</td><td>${esc(x.opmerking)}</td></tr>`).join('')}${leeg(4 - lb.inspecties.length + 1, 5)}</tbody></table>
    ${kop('2.6', 'Onderbouwingen van afwijkingen')}
    <table class="lb-tab"><thead><tr><th style="width:12%">Datum</th><th style="width:30%">Afwijking</th><th>Onderbouwing</th><th style="width:18%">Akkoord door</th></tr></thead><tbody>
    ${lb.afwijkingen.map(x => `<tr><td>${d(x.datum)}</td><td>${esc(x.afwijking)}</td><td>${esc(x.onderbouwing)}</td><td>${esc(x.akkoord)}</td></tr>`).join('')}${leeg(4 - lb.afwijkingen.length + 1, 4)}</tbody></table>
    ${voet}
  </section>`;

  const naam = `Logboek VBB-installatie - ${o.naam} - ${k.naam}`.replace(/[\\/:*?"<>|]/g, '');
  const jaren = [...new Set([new Date().getFullYear(), ...o.beschikbaarheid.map(e => +String(e.datum).slice(0, 4)).filter(Boolean)])].sort((a, b) => b - a);
  app.innerHTML = `<div class="print-bar"><a class="btn ghost sm" href="#/logboek/${o.id}">← Terug naar logboek</a><span>${esc(naam)}.pdf</span><span class="sp"></span>
    <label style="font-size:12px">Jaar beschikbaarheid <select id="pj" style="width:auto;padding:3px 6px">${opt(jaren, jaar)}</select></label>
    <label style="font-size:12px;display:flex;gap:5px;align-items:center"><input type="checkbox" id="pl"${ui.lbLeeg ? ' checked' : ''} style="width:auto"> Lege regels om met de hand in te vullen</label>
    <button class="btn" id="pr">⎙ Afdrukken / PDF</button></div>
    <div class="lb-print">${voorblad}${inhoud}${formulier}${registraties}</div>`;
  $('#pj').onchange = e => { ui.lbJaar = +e.target.value; viewLogboekPrint(id); };
  $('#pl').onchange = e => { ui.lbLeeg = e.target.checked; viewLogboekPrint(id); };
  $('#pr').onclick = () => { const t = document.title; document.title = naam; window.print(); setTimeout(() => document.title = t, 1000); };
}
