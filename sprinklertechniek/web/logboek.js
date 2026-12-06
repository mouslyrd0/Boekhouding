/* Papieren logboek VBB-installatie per object — opzet volgens TB 80-2025 Bijlage 1 (model logboek).
   In de app vul je alleen het voorblad en de object- en contactgegevens in; de registratiebladen
   worden leeg afgedrukt en op locatie met de hand ingevuld.
   Scherm: #/logboek/<objectId> · Afdrukken: #/logboekprint/<objectId> */
'use strict';

const STANDAARD_FOTO = 'img/sprinklerruimte.jpg';
const CONTACTEN = [['eigenaar', 'Eigenaar'], ['gebruiker', 'Gebruiker'], ['beheerder', 'Beheerder'], ['beheerderBackup', 'Beheerder - backup'], ['installateur', 'Installatiebedrijf'], ['onderhouder', 'Onderhoudsbedrijf']];

function zoekObject(id) {
  for (const k of db.klanten) { const o = k.objecten.find(x => x.id === id); if (o) return { k, o }; }
  return {};
}
const contactVan = (o, sleutel) => sleutel === 'beheerder' ? o.beheerder : o.logboek.contacten[sleutel];
const fotoVan = o => o.logboek.foto || S().logboekFoto || STANDAARD_FOTO;

/* Foto verkleinen tot max. 1800 px en opslaan als JPEG */
function leesFoto(file, klaar) {
  const rd = new FileReader();
  rd.onload = () => {
    const img = new Image();
    img.onload = () => {
      const f = Math.min(1, 1800 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      klaar(c.toDataURL('image/jpeg', 0.86));
    };
    img.src = rd.result;
  };
  rd.readAsDataURL(file);
}

/* ================= LOGBOEK — INVULLEN ================= */
function viewLogboek(id) {
  const { k, o } = zoekObject(id);
  if (!o) { app.innerHTML = '<div class="card">Object niet gevonden. <a href="#/klanten">Terug</a></div>'; return; }
  zorgLogboek(db, k, o);
  const lb = o.logboek;
  const contactVelden = ([sl, titel]) => { const p = sl === 'beheerder' ? 'beheerder.' : `logboek.contacten.${sl}.`; return `<div class="lb-contact"><h3>${titel}</h3>${field('Naam', p + 'naam')}${field('Telefoon', p + 'telefoon')}${field('Telefoon buiten werktijd', p + 'telefoonBuiten')}${field('E-mail', p + 'email')}</div>`; };

  app.innerHTML = `
  <div class="head">
    <a href="#/klant/${k.id}" class="btn ghost sm">← ${esc(k.naam)}</a>
    <div><h1>Logboek VBB-installatie</h1><div class="sub">${esc(o.naam)} · ${esc(o.adres || '')} ${esc(o.plaats || '')}</div></div>
    <div class="sp"></div><a class="btn" href="#/logboekprint/${o.id}">⎙ Afdrukken</a></div>
  <div class="notice">Papieren logboek volgens TB 80-2025 Bijlage 1. Hier vul je alleen het voorblad en de object- en contactgegevens in. Het logboekformulier, de (twee)wekelijkse tests en de inspecties worden <b>leeg afgedrukt</b> en op locatie met de hand ingevuld. Het logboek hoort in de pompkamer.</div>

  <div class="card"><h2>Voorblad</h2>
    <div class="lb-voor">
      <div class="lb-fotovak"><img src="${esc(fotoVan(o))}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'lb-geenfoto',textContent:'Nog geen foto. Kies een eigen foto.'}))"></div>
      <div>
        <p class="hint" style="margin-top:0">Foto van de sprinklerruimte, het kleppenstation of de pompkamer van dit object. Liggend formaat werkt het best.</p>
        <div class="btn-row"><label class="btn ghost sm" style="cursor:pointer">Eigen foto kiezen…<input type="file" id="lbfile" accept="image/*" hidden></label>
          ${lb.foto ? '<button class="btn ghost sm" id="lbstd">Standaardfoto gebruiken</button>' : ''}</div>
        <div class="grid g2" style="margin-top:12px">${field('Objectnaam op voorblad', 'naam')}${field('Fotobijschrift / bron (optioneel)', 'logboek.fotoBron')}</div>
      </div></div></div>

  <div class="card"><h2>1.2 Object- en contactgegevens</h2>
    <h3>Adresgegevens van de installatie</h3><div class="grid g2">${field('Straat en nummer', 'adres')}${field('Postcode en plaats', 'plaats')}</div>
    <div class="lb-contacten">${CONTACTEN.map(contactVelden).join('')}</div></div>

  <div class="card"><h2>1.3 Afmelden en sturingen overbruggen</h2>
    <div class="notice">Alles op deze kaart mag je digitaal invullen. Wat je leeg laat, wordt als lege regel afgedrukt, zodat het op locatie met de pen kan worden ingevuld.</div>
    <div class="grid g2">${field('Storingsnummer onderhoudsbedrijf', 'logboek.storingsnummer')}${field('Tekst onder het storingsnummer', 'logboek.storingTekst')}</div>
    <h3 style="margin-top:12px">Meld de installatie af bij de onderstaande posten</h3><div id="afp"></div>
    <h3 style="margin-top:12px">Via internet / hyperlink</h3><div id="afi"></div>
    <h3 style="margin-top:12px">Overbrug de hieronder aangegeven sturingen</h3><div id="afs"></div>
    <div class="grid g2" style="margin-top:10px">${field('Aantal uitschakelen (stuks)', 'logboek.afmelden.aantal')}</div>
    ${field('Aanvullende informatie', 'logboek.afmelden.info', 'textarea', 'wide')}
  </div>

  <div class="card"><h2>Gegevens voor het logboekformulier (2.1)</h2>
    <div class="grid">${field('Totaal aantal aangesloten sprinklers', 'installatie.aantalSprinklers', 'number')}${field('Minimaal vereiste systeembeschikbaarheid (%)', 'installatie.beschikbaarheidEis')}</div>
    <p class="hint">Deze waarden worden vooraf ingevuld op elk blad van het logboekformulier.</p></div>`;

  bind(app, o);
  const af = lb.afmelden;
  tableEditor($('#afp'), af.posten, [{ key: 'organisatie', label: 'Organisatie', w: '30%' }, { key: 'telefoon', label: 'Telefoon', w: '30%' }, { key: 'oms', label: 'OMS / aansluitnummer' }], { addLabel: 'Post', newRow: () => ({ organisatie: '', telefoon: '', oms: '' }) });
  tableEditor($('#afi'), af.internet, [{ key: 'omschrijving', label: 'Omschrijving', w: '30%' }, { key: 'adres', label: 'Internetadres', w: '30%' }, { key: 'code', label: 'Wachtwoord en code' }], { addLabel: 'Internetregel', empty: 'Leeg: wordt met de pen ingevuld', newRow: () => ({ omschrijving: '', adres: '', code: '' }) });
  tableEditor($('#afs'), af.sturingen, [{ key: 'tekst', label: 'Sturing die overbrugd moet worden' }], { move: true, addLabel: 'Sturing', empty: 'Leeg: wordt met de pen ingevuld', newRow: () => ({ tekst: '' }) });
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
  const n = ui.lbBladen = Object.assign({ f21: 6, f22: 3, f23: 1 }, ui.lbBladen || {});
  const eis = String(inst.beschikbaarheidEis || '').trim();
  const af = lb.afmelden;
  /* ingevulde regels afdrukken en aanvullen met lege regels voor de pen (minimaal 'min' regels) */
  const aanvul = (lijst, min) => { const vol = (lijst || []).filter(x => Object.values(x).some(v => String(v || '').trim())); return vol.concat(Array.from({ length: Math.max(0, min - vol.length) }, () => ({}))); };
  const foto = fotoVan(o);
  const rijen = (aantal, cols) => Array.from({ length: aantal }, () => `<tr>${'<td></td>'.repeat(cols)}</tr>`).join('');
  const kopbalk = `<div class="lbx-kop"><span>Logboek VBB-installatie</span><span>${esc(o.naam)}</span></div>`;
  const sectie = (nr, titel) => `<div class="lbx-sectie"><span>${nr}</span><h2>${titel}</h2></div>`;
  const blad = (i, tot) => `<div class="lbx-blad">Blad <b>${i}</b> van <b>${tot}</b></div>`;
  const contactBlok = ([sl, titel]) => { const c = contactVan(o, sl) || {}; return `<div class="lbx-ct"><div class="lbx-ct-t">${titel}</div><dl><dt>Naam</dt><dd>${esc(c.naam)}</dd><dt>Telefoon</dt><dd>${esc(c.telefoon)}</dd><dt>Tel. buiten werktijd</dt><dd>${esc(c.telefoonBuiten)}</dd><dt>E-mail</dt><dd>${esc(c.email)}</dd></dl></div>`; };

  const voorblad = `
  <section class="lbx-cover">
    <div class="lbx-cover-foto"><img src="${esc(foto)}" alt="" onerror="this.parentElement.classList.add('leeg');this.remove()"></div>
    <div class="lbx-cover-rood">
      <div class="lbx-cover-titel">Logboek</div>
      <div class="lbx-cover-sub">VBB-installatie</div>
      <div class="lbx-cover-obj">${esc(o.naam)}</div>
      <div class="lbx-cover-adres">${esc(o.adres || '')}${o.plaats ? ' · ' + esc(o.plaats) : ''}</div>
    </div>
    <div class="lbx-streep"></div>
    <div class="lbx-cover-onder">
      <div class="lbx-cover-grid">
        <div><span>Beheerder</span><b>${esc(o.beheerder.naam || '')}</b>${esc(o.beheerder.telefoon || '')}</div>
        <div><span>Eigenaar</span><b>${esc(lb.contacten.eigenaar.naam || '')}</b>${esc(lb.contacten.eigenaar.telefoon || '')}</div>
        <div><span>Installatie</span><b>${esc(inst.systeem || '')}</b>${inst.aantalSprinklers ? esc(inst.aantalSprinklers) + ' sprinklers' : ''}${inst.certificaat ? ' · cert. ' + esc(inst.certificaat) : ''}</div>
        <div><span>Onderhoud</span><b>${esc(lb.contacten.onderhouder.naam || b.naam)}</b>${esc(lb.contacten.onderhouder.telefoon || '')}</div>
      </div>
      <div class="lbx-cover-voet">
        <div><b>Dit logboek blijft in de pompkamer.</b><br>Opgesteld volgens TB 80-2025, Bijlage 1 (model logboek).</div>
        <div class="lbx-cover-logo">${b.logo ? `<img src="${b.logo}" alt="">` : `${logoSVG(S().kleur, 30)}<span>${esc(b.naam)}</span>`}</div>
      </div>
    </div>
    ${lb.fotoBron ? `<div class="lbx-cover-bron">${esc(lb.fotoBron)}</div>` : ''}
  </section>`;

  const informatie = `
  <section class="lbx-pag">
    ${kopbalk}
    <div class="lbx-inhoud lbx-inhoud-groot">
      <div class="lbx-inhoud-t">Inhoud</div>
      <div class="lbx-inhoud-k"><b>1</b> Informatie</div>
      <div class="lbx-inhoud-r"><span>1.1</span>Doel van het logboek</div><div class="lbx-inhoud-r"><span>1.2</span>Object- en contactgegevens</div><div class="lbx-inhoud-r"><span>1.3</span>Afmelden en sturingen overbruggen</div>
      <div class="lbx-inhoud-k"><b>2</b> Registraties</div>
      <div class="lbx-inhoud-r"><span>2.1</span>Logboekformulieren</div><div class="lbx-inhoud-r"><span>2.2</span>Rapportages (twee)wekelijkse test</div><div class="lbx-inhoud-r"><span>2.3</span>Rapportages van de inspectie-instelling</div>
    </div>
    ${sectie('1.1', 'Doel van het logboek')}
    <p>In het logboek moeten alle gebeurtenissen die betrekking hebben op de installatie zonder uitzondering chronologisch worden vermeld. Ook rapportages moeten volledig in deze map worden opgenomen.</p>
    <p>De beheerder is ervoor verantwoordelijk dat het logboek aanwezig en actueel is. Het logboek moet toegankelijk zijn voor de onderhouder en in de nabijheid van de installatie, bij voorkeur in de pompkamer. De vastleggingen moeten waarheidsgetrouw zijn. Gegevens mogen niet worden verwijderd of ongecontroleerd gemuteerd (TB 80 §5.7).</p>
  </section>
  <section class="lbx-pag">
    ${kopbalk}
    ${sectie('1.2', 'Object- en contactgegevens')}
    <div class="lbx-adres"><div><span>Straat en nummer</span><b>${esc(o.adres || '')}</b></div><div><span>Postcode en plaats</span><b>${esc(o.plaats || '')}</b></div></div>
    <div class="lbx-ct-grid">${CONTACTEN.map(contactBlok).join('')}</div>
  </section>
  <section class="lbx-pag">
    ${kopbalk}
    ${sectie('1.3', 'Afmelden en sturingen overbruggen')}
    <p class="lbx-klein">Bij werkzaamheden, storing of buitenbedrijfstelling van de installatie: eerst afmelden bij de onderstaande posten en daarna de aangegeven sturingen overbruggen. Na afloop alles terugzetten en de installatie weer aanmelden.</p>
    <div class="lbx-storing"><span>Storingen</span><b>${esc(lb.storingsnummer || '')}</b><div>${esc(lb.storingTekst || '')}</div></div>
    <table class="lbx-afm">
      <tr><th colspan="3" class="lbx-afm-t">Meld de installatie af bij de onderstaande posten</th></tr>
      <tr class="lbx-afm-k"><td style="width:34%">Organisatie</td><td style="width:33%">Telefoon</td><td>OMS / aansluitnummer</td></tr>
      ${aanvul(af.posten, 3).map(x => `<tr><td class="lbx-afm-l">${esc(x.organisatie)}</td><td>${esc(x.telefoon)}</td><td>${esc(x.oms)}</td></tr>`).join('')}
      <tr class="lbx-afm-k"><td>Via internet / hyperlink</td><td>Internetadres</td><td>Wachtwoord en code</td></tr>
      ${aanvul(af.internet, 2).map(x => `<tr><td>${esc(x.omschrijving)}</td><td>${esc(x.adres)}</td><td>${esc(x.code)}</td></tr>`).join('')}
    </table>
    <table class="lbx-afm">
      <tr><th colspan="3" class="lbx-afm-t">Overbrug de hieronder aangegeven sturingen</th></tr>
      ${aanvul(af.sturingen, 7).map(x => `<tr><td colspan="3">${esc(x.tekst)}</td></tr>`).join('')}
      <tr class="lbx-afm-aantal"><td style="width:34%">Aantal uitschakelen</td><td style="width:20%">${esc(af.aantal)}</td><td>stuks</td></tr>
    </table>
    <table class="lbx-afm">
      <tr><th colspan="3" class="lbx-afm-t">Aanvullende informatie</th></tr>
      ${aanvul(String(af.info || '').split('\n').filter(t => t.trim()).map(tekst => ({ tekst })), 3).map(x => `<tr><td colspan="3">${esc(x.tekst)}</td></tr>`).join('')}
    </table>
  </section>`;

  const f21 = Array.from({ length: n.f21 }, (_, i) => `
  <section class="lbx-pag lbx-land">
    ${kopbalk}
    <div class="lbx-formkop">${i === 0 ? '<span class="lbx-nr">2.1</span>' : ''}<b>Logboek</b><span>Totaal aantal aangesloten sprinklers: <i>${esc(inst.aantalSprinklers || '')}</i></span><span>Jaar: <i></i></span>${blad(i + 1, n.f21)}</div>
    <table class="lbx-form"><thead><tr><th style="width:9%">Datum</th><th style="width:6%">Tijd<br>begin</th><th style="width:6%">Tijd<br>einde</th><th style="width:7%">T<sub>nb</sub><br>(uren)</th><th style="width:9%">Aantal sprinklers buiten bedrijf</th><th style="width:7%">R<sub>nb</sub></th><th style="width:7%">RT<sub>nb</sub><br>(uren)</th><th>Omschrijving</th><th style="width:9%">Paraaf</th></tr></thead>
    <tbody>${rijen(13, 9)}</tbody></table>
    <table class="lbx-totaal">
      <tr><td>Totaal niet beschikbaar (h)</td><td></td></tr>
      <tr><td>Geregistreerde systeembeschikbaarheid (%)</td><td></td></tr>
      <tr><td>Minimaal vereiste systeembeschikbaarheid (%)</td><td>${eis ? esc(eis) : ''}</td></tr>
      <tr><td>Zijn onderdelen langer dan 144 h buiten bedrijf geweest (T<sub>nb</sub> groter dan 144 h per gebeurtenis)?</td><td class="lbx-jn">ja / nee</td></tr>
    </table>
  </section>`).join('');

  const f22 = Array.from({ length: n.f22 }, (_, i) => `
  <section class="lbx-pag">
    ${kopbalk}
    ${i === 0 ? sectie('2.2', 'Rapportages (twee)wekelijkse test') + '<p class="lbx-klein">Volgens TB 80 hoofdstuk 6 en 8. Noteer elke test, ook als alles in orde is. Afwijkingen direct melden aan de beheerder en de onderhouder.</p>' : ''}
    <div class="lbx-tabkop"><b>(Twee)wekelijkse test</b>${blad(i + 1, n.f22)}</div>
    <table class="lbx-form lbx-staand"><thead><tr><th style="width:13%">Datum</th><th style="width:20%">Uitgevoerd door</th><th style="width:9%">In orde</th><th style="width:9%">Afwijking</th><th>Bijzonderheden / genomen maatregelen</th><th style="width:10%">Paraaf</th></tr></thead>
    <tbody>${rijen(i === 0 ? 21 : 25, 6)}</tbody></table>
  </section>`).join('');

  const f23 = Array.from({ length: n.f23 }, (_, i) => `
  <section class="lbx-pag">
    ${kopbalk}
    ${i === 0 ? sectie('2.3', 'Rapportages van de inspectie-instelling') + '<p class="lbx-klein">Noteer elke inspectie en archiveer het inspectierapport achter dit blad.</p>' : ''}
    <div class="lbx-tabkop"><b>Inspecties</b>${blad(i + 1, n.f23)}</div>
    <table class="lbx-form lbx-staand"><thead><tr><th style="width:13%">Datum</th><th style="width:20%">Inspectie-instelling</th><th style="width:16%">Rapportnummer</th><th style="width:16%">Resultaat</th><th>Opmerking</th><th style="width:10%">Paraaf</th></tr></thead>
    <tbody>${rijen(i === 0 ? 21 : 25, 6)}</tbody></table>
  </section>`).join('');

  const naam = `Logboek VBB-installatie - ${o.naam} - ${k.naam}`.replace(/[\\/:*?"<>|]/g, '');
  const aantal = (key, label) => `<label style="font-size:12px;display:flex;gap:5px;align-items:center">${label}<input type="number" min="0" max="30" data-n="${key}" value="${n[key]}" style="width:56px;padding:3px 6px"></label>`;
  app.innerHTML = `<div class="print-bar"><a class="btn ghost sm" href="#/logboek/${o.id}">← Terug</a><span>${esc(naam)}.pdf</span><span class="sp"></span>
    <span style="font-size:12px;opacity:.8">Aantal bladen:</span>${aantal('f21', '2.1 logboek')}${aantal('f22', '2.2 test')}${aantal('f23', '2.3 inspectie')}
    <button class="btn" id="pr">⎙ Afdrukken / PDF</button></div>
    <div class="lbx">${voorblad}${informatie}${f21}${f22}${f23}</div>`;
  $$('[data-n]').forEach(i => i.onchange = () => { n[i.dataset.n] = Math.max(0, Math.min(30, parseInt(i.value) || 0)); viewLogboekPrint(id); });
  $('#pr').onclick = () => { const t = document.title; document.title = naam; window.print(); setTimeout(() => document.title = t, 1000); };
}
