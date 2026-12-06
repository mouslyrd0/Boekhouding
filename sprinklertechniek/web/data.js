/* Standaardinstellingen, TB 80-2025-sjabloon en voorbeeldgegevens.
   Alles hieronder is in de app zelf aan te passen via Instellingen. */
'use strict';

const DATA_VERSIE = 4;
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addYears = (s, n) => { if (!s || !n) return ''; const d = new Date(s + 'T00:00:00'); d.setMonth(d.getMonth() + Math.round(n * 12)); return iso(d); };
const clone = o => JSON.parse(JSON.stringify(o));

function standaardInstellingen() {
  return {
    bedrijf: {
      naam: 'Sprinklertechniek', slogan: 'Onderhoud van watervoerende VBB-systemen',
      adres: 'Industrieweg 12', postcode: '1234 AB', plaats: 'Amersfoort',
      telefoon: '033 - 123 45 67', email: 'planning@sprinklertechniek.nl', website: 'www.sprinklertechniek.nl',
      kvk: '12345678', btw: 'NL001234567B01', iban: 'NL00 BANK 0123 4567 89',
      gecertificeerd: true,
      certificering: 'Gecertificeerd volgens CCV-certificatieschema Onderhoud VBB-installaties',
      logo: ''
    },
    kleur: '#8b1a1a',
    rapport: {
      prefix: 'RvO',
      titel: 'Rapport van Onderhoud',
      norm: 'Technisch Bulletin 80-2025 — Beheer en onderhoud van watervoerende VBB-systemen (CCV)',
      verklaringGecertificeerd: '{bedrijf} verklaart dat met uitzondering van de hiervoor onder 4 vermelde uitsluitingen de werkzaamheden zijn uitgevoerd conform hoofdstuk 2 van het CCV-certificatieschema Onderhoud VBB-installaties en Technisch Bulletin 80. De onderhouden delen van de VBB-installatie bevinden zich in nominale staat, met uitzondering van de in punt 6, 7 en 8 genoemde gebreken.',
      verklaringNiet: '{bedrijf} verklaart dat met uitzondering van de hiervoor onder 4 vermelde uitsluitingen de werkzaamheden zijn uitgevoerd conform Technisch Bulletin 80. De onderhouden delen van de VBB-installatie bevinden zich in nominale staat, met uitzondering van de in punt 6, 7 en 8 genoemde gebreken.',
      voettekst: 'Dit rapport is opgesteld volgens TB 80-2025 Bijlage 3 (model rapport van onderhoud). De beheerder archiveert dit rapport in het logboek. Op al onze werkzaamheden zijn onze algemene voorwaarden van toepassing.',
      toonLegeItems: false,
      basisinfo: ['Onderhouds- en bedieningsvoorschriften', 'Alle ontwerpdocumenten (tekeningen en berekeningen)', 'Fabrieksspecificaties van toegepaste te onderhouden componenten', 'Testinstructies en testrapporten', 'Componentenoverzicht met daarin aangegeven de frequentie van onderhoud', 'Lijst: Nominale (instel)waarden', 'Vorige rapport van onderhoud of rapport van interne eindcontrole', 'Nul-opname op locatie'],
      samenvattingPunten: ['Opleverdocumentatie aanwezig', 'Watervoorziening in nominale staat', 'Schuimvormend middel en schuimbijmenging in nominale staat', 'Het leidingnet en de alarmkleppen zijn in nominale staat', 'Meldinstallatie in nominale staat', 'Brand- en storingsmeldingen en doormeldingen worden correct gesignaleerd en gemeld', 'Sturingen worden correct uitgevoerd']
    },
    monteurs: [
      { naam: 'Jeroen de Vries', functie: 'Onderhoudsdeskundige VBB', telefoon: '06-11223344' },
      { naam: 'Sanne Bakker', functie: 'Onderhoudsmonteur VBB', telefoon: '06-22334455' },
      { naam: 'Mehmet Yilmaz', functie: 'Onderhoudsmonteur VBB', telefoon: '06-33445566' }
    ],
    afspraakTypes: [
      { naam: 'Jaarlijks onderhoud', kleur: '#8b1a1a' },
      { naam: 'Jaarlijks + meerjaarlijks onderhoud', kleur: '#6b1d5c' },
      { naam: '(Twee)wekelijkse test en controle', kleur: '#c2571a' },
      { naam: 'Storing / reparatie', kleur: '#d1121b' },
      { naam: 'Jaarlijks onderhoud sprinklerinstallatie (excl. pompsets)', kleur: '#a8322d' },
      { naam: 'Jaarlijks onderhoud dieselpompset', kleur: '#7a4b12' },
      { naam: 'Jaarlijks onderhoud elektropompset', kleur: '#9a6a12' },
      { naam: 'Jaarlijks onderhoud onderwaterpomp', kleur: '#3d6b2a' },
      { naam: 'Jaarlijks onderhoud bronpomp', kleur: '#2f6b5e' },
      { naam: 'Capaciteitstest / pompproef', kleur: '#1f7a3d' },
      { naam: 'Inwendig leidingonderzoek', kleur: '#14596b' },
      { naam: 'Inspectie begeleiding', kleur: '#2a5d9f' },
      { naam: 'Offerte / opname', kleur: '#555555' }
    ],
    afspraakStatussen: ['Gepland', 'Bevestigd', 'Onderweg', 'Uitgevoerd', 'Geannuleerd'],
    intervallen: [
      { code: 'W', naam: '(Twee)wekelijks' },
      { code: 'J', naam: 'Jaarlijks' },
      { code: 'MJ', naam: 'Meerjaarlijks (volgens onderhoudsmatrix)' }
    ],
    onderhoudsTypen: [
      ...standaardOnderhoudsTypen()
    ],
    systeemTypes: ['Sprinklerinstallatie (nat)', 'Sprinklerinstallatie (droog)', 'Sprinklerinstallatie (nat/droog)', 'Sprinklerinstallatie met pre-action', 'Watersproei-installatie (deluge)', 'Schuimbijmeng-installatie', 'Zwaarschuim-installatie', 'Middelschuim-installatie', 'Lichtschuim-installatie', 'Lage druk watermistinstallatie', 'Hoge druk watermistinstallatie', 'Bluswaterleidingsysteem met hydranten', 'Blusmonitoren'],
    categorieen: [
      { code: 'W', naam: 'Kan wachten tot het volgende onderhoud', kort: 'Kan wachten', kleur: '#c27a00', termijn: 'Volgend onderhoud' },
      { code: 'N', naam: 'Kan niet wachten tot het volgende onderhoud', kort: 'Kan niet wachten', kleur: '#b3121b', termijn: 'Direct' }
    ],
    logboekSoorten: ['Onderhoud', '(Twee)wekelijkse test', 'Storing', 'Buitenbedrijfstelling', 'Reparatie', 'Aanpassing / wijziging', 'Inspectie', 'Brand / alarm', 'Overig'],
    conclusies: [
      { naam: 'De onderhouden delen van de VBB-installatie bevinden zich in nominale staat', kleur: '#1f7a3d' },
      { naam: 'De VBB-installatie is operationeel, met uitzondering van de onder 7 en 8 genoemde gebreken', kleur: '#c27a00' },
      { naam: 'De VBB-installatie is niet (volledig) operationeel — direct actie vereist', kleur: '#b3121b' }
    ]
  };
}

/* Onderhoudstypen. intervallen = welke punten (W/J/MJ); bladen + modus = welke registratiebladen:
   modus 'zonder' = alle bladen behalve de genoemde, modus 'alleen' = uitsluitend de genoemde. */
const POMPSETS = ['b18', 'b19', 'b20', 'b21'];
function standaardOnderhoudsTypen() {
  return [
    { naam: 'Jaarlijks onderhoud', intervallen: 'W,J', modus: 'zonder', bladen: [] },
    { naam: 'Jaarlijks + meerjaarlijks onderhoud', intervallen: 'W,J,MJ', modus: 'zonder', bladen: [] },
    { naam: '(Twee)wekelijkse test en controle', intervallen: 'W', modus: 'zonder', bladen: [] },
    { naam: 'Jaarlijks onderhoud sprinklerinstallatie (excl. pompsets)', intervallen: 'W,J', modus: 'zonder', bladen: POMPSETS.slice() },
    { naam: 'Jaarlijks onderhoud dieselpompset', intervallen: 'J', modus: 'alleen', bladen: ['b18'] },
    { naam: 'Jaarlijks onderhoud elektropompset', intervallen: 'J', modus: 'alleen', bladen: ['b19'] },
    { naam: 'Jaarlijks onderhoud onderwaterpomp', intervallen: 'J', modus: 'alleen', bladen: ['b20'] },
    { naam: 'Jaarlijks onderhoud bronpomp', intervallen: 'J', modus: 'alleen', bladen: ['b21'] },
    { naam: 'Storing / reparatie', intervallen: '', modus: 'zonder', bladen: [] }
  ];
}
function bladInType(t, id) {
  if (!t) return true; const l = t.bladen || [];
  return t.modus === 'alleen' ? l.includes(id) : !l.includes(id);
}
/* Maateenheid (kenmerk) achter de in te vullen waarde, afgeleid uit de normtekst */
function raadKenmerk(tekst, blad) {
  const t = (tekst || '').toLowerCase();
  const R = [
    [/aantal en type|accupeil|visuele controle|verschuimingsgetal|filmvorming|sediment|batch|locatie|type sprinkler|type concentraat|fabrikant|merknaam|\bsin\b|omschrijving|conclusie|resultaten|alcohol|visuele eigenschappen|suppletie|waterkwaliteit|bij de bovengenoemde/, ''],
    [/bouwjaar/, 'jaar'], [/seconden/, 's'], [/uitwateringstijd/, 'min'],
    [/datum|laatste vervanging/, 'datum'],
    [/isolatieweerstand/, 'MΩ'], [/spanning \(v\) en capaciteit/, 'V / Ah'], [/capaciteitsmeting/, 'Ah'], [/spanning/, 'V'],
    [/\bstroom/, 'A'], [/toerental/, 'omw/min'], [/draaiuren/, 'h'], [/opvoerhoogte/, 'm'],
    [/homogeniteit|concentratie|bijmengpercentage/, '%'], [/soortelijke massa/, 'kg/l'], [/ph meting/, 'pH'], [/viscositeit/, 'mPa·s'],
    [/nok afstand/, 'mm'], [/slagen|aantal/, 'st.'],
    [/inhoud/, ['b51', 'b52'].includes(blad) ? 'l' : 'm³'],
    [/waterniveau|niveauschakelaar/, 'm'],
    [/capaciteitstest|debiet punt|vereist debiet/, 'l/min · bar'],
    [/nul.?opbrengst|druk|manometer/, 'bar'],
    [/debiet/, 'l/min'],
    [/temperatuur|thermostat|tracing|verwarming/, '°C']
  ];
  for (const [re, k] of R) if (re.test(t)) return k;
  return '';
}
function zetKenmerken(sjabloon) {
  sjabloon.forEach(sec => sec.items.forEach(it => { if (it.kenmerk === undefined) it.kenmerk = it.soort === 'm' ? raadKenmerk(it.tekst, sec.id) : ''; }));
  return sjabloon;
}

/* (Twee)wekelijkse test en controle — TB 80-2025 hoofdstuk 6 en 8.
   Volgens hfdst. 8 moeten deze taken ook tijdens het jaarlijks onderhoud worden uitgevoerd. */
function wekelijkseSectie() {
  const W = [
    ['Drinkwaterleiding: capaciteitstest bij aansluiting op drukverhogingspomp', 'dwl', 'm'],
    ['Drinkwaterleiding: lagedruksignalering controleren', 'dwl'],
    ['Watervoorraad: waterniveau controleren', 'reservoir,openwater,bassin', 'm'],
    ['Zuigput: niveauschakelaars, controle instelling en werking', 'openwater,bassin'],
    ['Temperatuursignaalgevers: controle instelling en werking (bij verwachte temperatuur < 4 °C)', 'reservoir,openwater,bassin'],
    ['Apparatuur om een wak te garanderen: werking en instelling (bij bevriezingsgevaar)', 'reservoir,openwater,bassin'],
    ['Tracing en isolatie van de leidingen (bij bevriezingsgevaar)', 'reservoir'],
    ['Suppletie: controleren en testen', 'reservoir,openwater,bassin'],
    ['Voetklep: testen', 'reservoir,openwater,bassin'],
    ['Druktank: niveauschakelaars vulinrichting en drukschakelaar lagedruk DWL (instelling en werking)', 'druktank', 'm'],
    ['Druktank: vulpomp en compressor operationeel; peilglas controleren (aftappen en afsluiten)', 'druktank'],
    ['Druktank: corrosie en lekkage van leidingen en verbindingen (lucht en water)', 'druktank'],
    ['Pompkamer: temperatuur van de ruimte, temperatuurregeling en temperatuursignalering', '', 'm'],
    ['Dieselmotor gedreven pompset: testdraaien', 'diesel'],
    ['Dieselmotor gedreven pompset: draaiuren registreren', 'diesel', 'm'],
    ['Elektromotor gedreven pompset: testdraaien', 'elektro'],
    ['Noodstroomaggregaat: testdraaien', 'nsa'],
    ['Onderwaterpomp: testdraaien en draaiuren registreren', 'onderwater', 'm'],
    ['Bronpomp: controle en test volgens bijlage 3', 'bron'],
    ['Jockeypomp: testen op drukdaling, start en stop', 'jockey'],
    ['Vuilwaterafvoer: pomp functioneel beproeven en controleren', 'vuilwater'],
    ['Vulinrichting (primingtank): visuele in- en uitwendige controle vultank', 'priming'],
    ['Hoofd- en sectieafsluiters zonder standbewaking, slot of zegel: controle stand', ''],
    ['Gestuurde afsluiter/actuator: functioneel testen op volledig openen en sluiten', 'gestuurd'],
    ['Drukregelklep en overstortklep: testen op afsluitende werking', 'drukregel'],
    ['Brandweeraansluiting: visuele controle op beschadigingen', 'bwa'],
    ['Manometers: controleren en aflezen', '', 'm'],
    ['Opstellingsruimte alarmkleppen: temperatuur (bij bevriezingsgevaar), temperatuurregeling en -signalering', '', 'm'],
    ['Alarmkleppen (alle typen): systeemdruk boven en onder de alarmklep controleren', '', 'm'],
    ['Alarmkleppen (alle typen): afsluiter onder en eventueel boven de klep controleren', ''],
    ['Alarmkleppen: brand- en storingsmelding testen', ''],
    ['Droge / pre-action alarmklep: lagedruksignalering testen', 'droog,preaction'],
    ['Persluchtvoorziening: functionele test en controle in- en uitschakeldruk', 'perslucht,droog,preaction', 'm'],
    ['Persluchtvoorziening/drogers: condens en vocht aftappen', 'perslucht,droog,preaction'],
    ['Gebouw: ruimtetemperatuur natte systemen tijdens periode van bevriezingsgevaar', '', 'm'],
    ['Stromingsschakelaar bij OAI of als vervanger van de alarmklepfunctie: signalering testen', 'flowswitch'],
    ['Elektrische lintverwarming (tracing): controle en test', 'tracing'],
    ['Schuimpomp: controleren en testen, inclusief aansturing', 'schuimpomp'],
    ['Menger/injectietoestel en elektronische bijmenginstallatie: controle volgens fabrikant', 'schuim'],
    ['Aanwijsborden en tekstplaten: controle', ''],
    ['Doormelding: brand- en storingsmelding testen', ''],
    ['Hoge druk watermist: waterniveau (zonder elektrische bewaking), beperkte watervoorraad, manometers voor/achter filter', 'hdwm', 'm'],
    ['Blusmonitoren: visuele controle en controle op gangbaarheid', 'monitor']
  ];
  return {
    id: 'w', nr: '', titel: '(Twee)wekelijkse test en controle', groep: 'Test en controle (TB 80 hoofdstuk 6 en 8)', soort: 'installatie', comp: '',
    notitie: 'Alle (twee)wekelijkse taken worden ook tijdens het jaarlijks onderhoud door de onderhouder uitgevoerd.',
    items: W.map(([t, c, s], i) => ({ id: 'w-' + (i + 1), nr: String(i + 1), sub: '', tekst: t, soort: s || 'c', interval: 'W', comp: c }))
  };
}
function signaleringSectie() {
  return {
    id: 's7', nr: '', titel: 'Signalering, alarmering en sturing', groep: 'Meldinstallatie en doormeldinstallatie', soort: 'installatie', comp: '', notitie: 'TB 80-2025 hoofdstuk 8 en 9 (7.1–7.5)',
    items: [
      ['Alarmbel (waterslagbel): controle en test'], ['Aanwijsborden en tekstplaten: controle'],
      ['Doormelding: brand- en storingsmelding testen (meldkamer / PAC)'], ['Sturingen (bijv. liften, OAI, deuren) correct uitgevoerd']
    ].map(([t], i) => ({ id: 's7-' + (i + 1), nr: String.fromCharCode(97 + i), sub: '', tekst: t, soort: 'c', interval: 'J', comp: '' }))
  };
}
function standaardSjabloon() {
  const bladen = clone(TB80_REGISTRATIEBLADEN);
  const i48 = bladen.findIndex(s => s.id === 'b48');
  bladen.splice(i48 + 1, 0, signaleringSectie());
  return zetKenmerken([wekelijkseSectie(), ...bladen]);
}

/* Meerjaarlijkse taken — TB 80-2025 hoofdstuk 8 (kolom "meer jaarlijks") → Deel B onderhoudsmatrix */
function standaardMatrixTaken() {
  return [
    ['Drinkwaterleiding', 'Terugstroombeveiliging (bacteriologische klep): beheer en onderhoud door drinkwaterbedrijf', 10, '1.15', 'dwl'],
    ['Reservoir', 'Controle van de binnenzijde (3, 5 of 10 jaar volgens TB 67)', 5, 'TB 67', 'reservoir'],
    ['Reservoir / open water / bassin', 'Voetklep: inwendig controleren, eventueel reviseren (2, 3 of 5 jaar)', 3, '1.14', 'reservoir,openwater,bassin'],
    ['Bassin', 'Bassin/vijver met liner c.q. folie: inwendige controle', 3, '1.16', 'bassin'],
    ['Druktank', 'Controle op inwendige en uitwendige corrosie, zo nodig stralen en coaten', 3, '', 'druktank'],
    ['Dieselmotor gedreven pompset', "Loodzuur accu's: vervangen", 2, '2.4', 'diesel'],
    ['Dieselmotor gedreven pompset', "Nikkel-cadmium accu's: vervangen (10/15 jaar)", 10, '2.4', 'diesel'],
    ['Onderwaterpomp', 'Visuele controle van de buitenzijde van de onderwaterpomp', 3, '2.18', 'onderwater'],
    ['Flowmeter', 'Bij schuimbijmengsystemen: kalibratie', 2, '6.8', 'schuim'],
    ['Hoofdkeerkleppen', 'Inwendig onderhoud', 3, '2.9', 'keerkleppen'],
    ['Sectiekeerkleppen', 'Inwendig onderhoud', 5, '2.9', ''],
    ['Drukregelklep en overstortklep', 'Revisie volgens opgave fabrikant; slijtbare onderdelen vervangen', 3, '2.8', 'drukregel'],
    ['Brandweer- en vulaansluiting', 'Revisie van afsluiter, terugslagklep en aansluitingen', 3, '', 'bwa'],
    ['Grondleiding', 'Doorspoelen', 2, '3.1', 'grond'],
    ['Grondleiding', 'Capaciteitstest', 2, '3.1', 'grond'],
    ['Alarmklep nat / keerklep met stromingsschakelaar', 'Revisie', 3, '4.5', 'nat'],
    ['Alarmklep droog', 'Full flow test', 3, '4.3, 4.14', 'droog'],
    ['Alarmklep droog', 'Revisie', 3, '4.7', 'droog'],
    ['Alarmklep droog', 'Luchtdichtheid sectie: testen', 3, '4.11', 'droog'],
    ['Alarmklep droog', 'Versneller: reviseren', 3, '4.1', 'droog'],
    ['Alarmklep deluge', 'Full flow test', 3, '4.14', 'deluge'],
    ['Alarmklep deluge', 'Revisie', 3, '4.13', 'deluge'],
    ['Alarmklep deluge', "Sproeipatronen en drukken tijdens de 'full flow test' controleren", 3, '4.15', 'deluge'],
    ['Alarmklep pre-action', 'Full flow test', 3, '4.14', 'preaction'],
    ['Alarmklep pre-action', 'Revisie', 3, '4.13', 'preaction'],
    ['Alarmklep pre-action', 'Luchtdichtheid sectie: testen', 3, '4.11', 'preaction'],
    ['Leidingen', 'Alle leidingen: inwendige controle (inwendig leidingonderzoek, zie Bijlage 4)', 25, '5.5', ''],
    ['Leidingen', 'Met lucht gevuld leidingnet (uitgezonderd stikstof): inwendige controle', 12.5, '5.5', 'droog,preaction'],
    ['Sprinklers', "Sprinklers 'extra high temperature': vervangen of testen", 5, '5.11', 'sprtest'],
    ['Sprinklers', 'Droge-, moeder- of pre-action-sprinklers: vervangen of testen', 20, '5.14', 'sprtest'],
    ['Sprinklers', 'Sprinklers: vervangen of testen', 50, '5.13', ''],
    ['Schuimbijmenginstallatie', 'Testen', 3, '6.6', 'schuim'],
    ['Schuimbijmenginstallatie', 'Terugslagklep schuim- en waterzijde: inwendige controle en reinigen', 3, '', 'schuim'],
    ['Lichtschuim', 'Leidingwerk en generatoren: inwendig onderzoek', 3, '5.5', 'lichtschuim'],
    ['Lage druk watermist', 'Sprinklers/nozzles zonder filter: vervangen of testen', 25, '5.13', 'ldwm'],
    ['Lage druk watermist', 'Sprinklers/nozzles met filter: vervangen of testen', 10, '5.13', 'ldwm'],
    ['Lage druk watermist', 'Leidingen nat systeem: inwendige controle', 12.5, '5.5', 'ldwm'],
    ['Lage druk watermist', 'Leidingen droog, pre-action, deluge: inwendige controle', 10, '5.5', 'ldwm'],
    ['Hoge druk watermist', 'Slangen watercilinders: vervangen', 5, '', 'hdwm'],
    ['Hoge druk watermist', 'Slangen aan de pomp: vervangen', 5, '', 'hdwm'],
    ['Hoge druk watermist', 'Sprinklers/nozzles met filter: vervangen', 10, '', 'hdwm'],
    ['Hoge druk watermist', 'Open nozzles: vervangen', 5, '', 'hdwm']
  ].map(([component, taak, jaren, verwijzing, comp]) => ({ component, taak, jaren, verwijzing, comp }));
}

/* ---------- componenten (eenheden) ----------
   Elk object heeft een lijst eenheden: één regel per fysiek component, bv.
   { blad: 'b39', ref: 'Natte alarmklep 1', locatie: 'Hal 1' }. Elke eenheid krijgt in het
   rapport een eigen registratieblad (Deel C) en eigen regels in de onderhoudsmatrix (Deel B). */
const STANDAARD_EENHEDEN = ['b28', 'b30', 'b32', 'b34', 'b35', 'b45', 'b48'];
const compCodes = c => (c || '').split(',').map(x => x.trim()).filter(Boolean);
const eenheidLabel = e => [e.ref, e.locatie].filter(Boolean).join(', ');
function bladVan(db, id) { return (db.sjabloon || []).find(s => s.id === id); }
function bladKort(db, id) { const b = bladVan(db, id); return b ? (b.kort || b.titel) : id; }
function nieuweEenheid(db, lijst, blad, locatie, extra) {
  const kort = bladKort(db, blad);
  let n = lijst.filter(e => e.blad === blad).length + 1;
  while (lijst.some(e => e.ref === kort + ' ' + n)) n++;
  return Object.assign({ id: uid(), blad, ref: kort + ' ' + n, locatie: locatie || '', type: '', sprinklers: '' }, extra || {});
}
function standaardEenheden(db) { const l = []; STANDAARD_EENHEDEN.forEach(b => { if (bladVan(db, b)) l.push(nieuweEenheid(db, l, b)); }); return l; }
/* Volgorde van eenheden gelijk aan de volgorde van de registratiebladen */
function sorteerEenheden(db, lijst) {
  const pos = {}; (db.sjabloon || []).forEach((s, i) => pos[s.id] = i);
  return lijst.map((e, i) => [e, i]).sort((a, b) => ((pos[a[0].blad] ?? 999) - (pos[b[0].blad] ?? 999)) || a[1] - b[1]).map(x => x[0]);
}
/* Aanwezige componentcodes van een object (afgeleid uit de eenheden) */
function codesVan(db, eenheden) {
  const set = new Set();
  (eenheden || []).forEach(e => { const b = bladVan(db, e.blad); compCodes(b ? b.comp : '').forEach(c => set.add(c)); });
  return set;
}
function heeftComp(db, eenheden, codes) {
  const c = compCodes(codes); if (!c.length) return true;
  const set = codesVan(db, eenheden); return c.some(x => set.has(x));
}
function bouwChecklist(db, typeNaam, eenheden) {
  eenheden = eenheden || [];
  const t = db.instellingen.onderhoudsTypen.find(x => x.naam === typeNaam);
  const codes = (t ? t.intervallen : 'W,J').split(',').map(s => s.trim()).filter(Boolean);
  const out = [];
  const kopie = (sec, e) => {
    const items = sec.items.filter(it => codes.includes(it.interval) && heeftComp(db, eenheden, it.comp))
      .map(it => ({ id: uid(), bron: it.id, nr: it.nr, sub: it.sub || '', tekst: it.tekst, soort: it.soort || 'c', kenmerk: it.kenmerk || '', interval: it.interval, status: '', vereist: '', gemeten: '', opmerking: '' }));
    if (sec.id === 'w') items.forEach((x, n) => { x.nr = String(n + 1); });
    const label = e ? eenheidLabel(e) : '';
    if (items.length) out.push({ id: uid(), bron: sec.id, eenheid: e ? e.id : '', nr: sec.nr, titel: sec.titel + (label ? ' — ' + label : ''), groep: sec.groep, notitie: sec.notitie || '', items });
  };
  db.sjabloon.forEach(sec => {
    if (!bladInType(t, sec.id)) return;
    if (sec.soort === 'component') eenheden.filter(e => e.blad === sec.id).forEach(e => kopie(sec, e));
    else if (heeftComp(db, eenheden, sec.comp)) kopie(sec);
  });
  return out;
}
/* Eenheden waarop een matrixtaak betrekking heeft: per code de eenheden van het eerste registratieblad met die code */
function eenhedenVoorTaak(db, eenheden, comp) {
  const res = [];
  compCodes(comp).forEach(c => {
    const blad = db.sjabloon.find(s => s.soort === 'component' && compCodes(s.comp).includes(c) && eenheden.some(e => e.blad === s.id));
    if (blad) eenheden.filter(e => e.blad === blad.id && !res.includes(e)).forEach(e => res.push(e));
  });
  return res;
}
function matrixRij(t, e) {
  return { id: uid(), eenheid: e ? e.id : '', basis: t.component, component: t.component + (e && eenheidLabel(e) ? ' — ' + eenheidLabel(e) : ''), taak: t.taak, jaren: t.jaren, verwijzing: t.verwijzing, laatst: '', volgende: '', uitgevoerd: false };
}
function bouwMatrix(db, eenheden) {
  eenheden = eenheden || []; const out = [];
  (db.matrixTaken || standaardMatrixTaken()).forEach(t => {
    if (!compCodes(t.comp).length) out.push(matrixRij(t));
    else eenhedenVoorTaak(db, eenheden, t.comp).forEach(e => out.push(matrixRij(t, e)));
  });
  return out;
}
/* Matrix bijwerken na wijziging van eenheden: nieuwe regels erbij, regels van verwijderde
   eenheden eruit, ingevulde data (laatst / volgende) van bestaande regels blijft behouden. */
function syncMatrix(db, oud, eenheden) {
  oud = oud || []; const ids = new Set(eenheden.map(e => e.id)); const used = new Set();
  const res = bouwMatrix(db, eenheden).map(n => {
    const m = oud.find(x => !used.has(x) && (n.eenheid ? (x.eenheid === n.eenheid && x.basis === n.basis && x.taak === n.taak) : (!x.eenheid && (x.basis || x.component) === n.basis && x.taak === n.taak)));
    if (!m) return n; used.add(m); return { ...m, component: n.component, basis: n.basis };
  });
  oud.forEach(x => { if (!used.has(x) && (!x.eenheid || ids.has(x.eenheid))) res.push(x); });
  return res;
}
/* Matrix van een (deel)rapport terugschrijven naar het object: alleen de betreffende regels bijwerken */
function matrixTerug(objMatrix, rMatrix) {
  rMatrix.forEach(x => {
    const m = objMatrix.find(o => x.eenheid ? (o.eenheid === x.eenheid && o.basis === x.basis && o.taak === x.taak) : (!o.eenheid && o.component === x.component && o.taak === x.taak));
    if (m) Object.assign(m, { laatst: x.laatst, volgende: x.volgende, jaren: x.jaren, uitgevoerd: false });
    else objMatrix.push({ ...clone(x), id: uid(), uitgevoerd: false });
  });
}
/* Registratiebladen van een rapport bijwerken na wijziging van eenheden (zonder ingevulde data te verliezen) */
function syncChecklist(db, r) {
  const E = r.eenheden || []; const byId = {}; E.forEach(e => byId[e.id] = e);
  const pos = {}; db.sjabloon.forEach((s, i) => pos[s.id] = i);
  r.checklist = r.checklist.filter(s => !s.eenheid || (byId[s.eenheid] && byId[s.eenheid].blad === s.bron));
  r.checklist.forEach(s => { if (s.eenheid) { const b = bladVan(db, s.bron), l = eenheidLabel(byId[s.eenheid]); if (b) s.titel = b.titel + (l ? ' — ' + l : ''); } });
  const key = s => [pos[s.bron] ?? 999, s.eenheid ? E.findIndex(e => e.id === s.eenheid) : -1];
  bouwChecklist(db, r.onderhoudsType, E).forEach(ns => {
    const best = ns.eenheid ? r.checklist.find(s => s.eenheid === ns.eenheid) : r.checklist.find(s => s.bron === ns.bron && !s.eenheid);
    if (best) {
      if (!ns.eenheid) { ns.items.forEach(it => { if (!best.items.some(x => x.bron === it.bron)) best.items.push(it); }); if (best.bron === 'w') best.items.forEach((x, n) => { x.nr = String(n + 1); }); }
      return;
    }
    const k = key(ns); let at = r.checklist.length;
    for (let i = 0; i < r.checklist.length; i++) { const k2 = key(r.checklist[i]); if (k2[0] > k[0] || (k2[0] === k[0] && k2[1] > k[1])) { at = i; break; } }
    r.checklist.splice(at, 0, ns);
  });
}
function volgendRapportNummer(db, datum) {
  const jaar = (datum || iso(new Date())).slice(0, 4);
  const pre = `${db.instellingen.rapport.prefix}-${jaar}-`;
  const max = db.rapporten.filter(r => (r.nummer || '').startsWith(pre))
    .reduce((m, r) => Math.max(m, parseInt(r.nummer.slice(pre.length)) || 0), 0);
  return pre + String(max + 1).padStart(3, '0');
}
function maakRapport(db, { klantId, objectId, afspraakId, type, datum, monteur, eenheidIds }) {
  const klant = db.klanten.find(k => k.id === klantId);
  const obj = klant && klant.objecten.find(o => o.id === objectId);
  datum = datum || iso(new Date());
  const S = db.instellingen;
  const m = S.monteurs.find(x => x.naam === monteur) || {};
  const t = S.onderhoudsTypen.find(x => x.naam === type);
  const iv = (t ? t.intervallen : '').split(',');
  let uitgevoerd = [iv.includes('W') && !iv.includes('J') ? '(Twee)wekelijkse test en controle' : '', iv.includes('J') ? 'Alle (twee)wekelijkse en jaarlijkse onderhoudswerkzaamheden' : '', iv.includes('MJ') ? 'Meerjaarlijkse onderhoudswerkzaamheden volgens de onderhoudsmatrix (Deel B)' : ''].filter(Boolean);
  // vorige rapport van dit object → matrix overnemen
  const vorige = db.rapporten.filter(r => r.objectId === objectId).sort((a, b) => b.datum.localeCompare(a.datum))[0];
  const alle = obj ? (obj.eenheden || []) : [];
  const eenheden = clone(eenheidIds ? alle.filter(e => eenheidIds.includes(e.id)) : alle.filter(e => bladInType(t, e.blad)));
  const deel = eenheden.length < alle.length || (t && t.modus === 'alleen');
  const ids = new Set(eenheden.map(e => e.id));
  let matrix = obj && obj.matrix && obj.matrix.length ? clone(obj.matrix) : (vorige ? clone(vorige.matrix) : bouwMatrix(db, alle));
  if (deel) matrix = matrix.filter(x => x.eenheid && ids.has(x.eenheid));
  matrix.forEach(x => { x.id = uid(); x.uitgevoerd = false; });
  if (deel) uitgevoerd = [type + ' van: ' + eenheden.map(eenheidLabel).join('; ')].concat(uitgevoerd.filter(x => x.startsWith('Meerjaarlijkse')));
  return {
    id: uid(), nummer: volgendRapportNummer(db, datum), klantId, objectId, afspraakId: afspraakId || '',
    datum, monteur: monteur || '', functie: m.functie || '', deskundige: '', onderhoudsType: type, status: 'Concept', uren: '', referentie: '',
    vervaldatum: obj ? obj.vervaldatum || '' : '', volgendOnderhoud: '',
    beheerder: obj ? clone(obj.beheerder || {}) : {},
    installatie: obj ? clone(obj.installatie) : {},
    eenheden, deelonderhoud: deel,
    productcertificatie: S.bedrijf.gecertificeerd ? 'wel' : 'niet',
    uitgevoerd: uitgevoerd.map(x => '• ' + x).join('\n'),
    onderaannemers: [],
    documenten: obj ? obj.documenten || '' : '',
    basisinfo: S.rapport.basisinfo.map(tekst => ({ tekst, waarde: '', opmerking: '' })),
    uitsluitingen: obj ? obj.uitsluitingen || '' : '',
    brandSindsVorige: '', aandachtspunten: obj ? obj.aandachtspunten || '' : '',
    samenvatting: S.rapport.samenvattingPunten.map(tekst => ({ tekst, waarde: '', opmerking: '' })),
    werkendeStaat: '', samenvattingTekst: '', conclusie: '',
    gebreken: vorige ? clone(vorige.gebreken.filter(g => !g.hersteld)).map(g => ({ ...g, id: uid(), omschrijving: g.omschrijving + ' (uit ' + vorige.nummer + ')' })) : [],
    actiesEigenaar: '', opmerkingen: '',
    matrix,
    checklist: bouwChecklist(db, type, eenheden),
    materialen: [],
    handtekeningMonteur: '', naamKlant: '', handtekeningKlant: '',
    aangemaakt: new Date().toISOString()
  };
}

/* ---------- logboek (TB 80-2025 Bijlage 1 — model logboek) ----------
   Gebeurtenissen (2.1 logboekformulier) staan in obj.beschikbaarheid, zodat ze ook de
   installatiebeschikbaarheid (§4.2) bepalen. De rest van het logboek staat in obj.logboek. */
const LEEG_CONTACT = () => ({ naam: '', telefoon: '', telefoonBuiten: '', email: '' });
function nieuwLogboek(db, k, o) {
  const b = db.instellingen.bedrijf;
  return {
    foto: '', fotoBron: '',
    contacten: {
      eigenaar: { naam: k ? k.naam : '', telefoon: k ? k.telefoon || '' : '', telefoonBuiten: '', email: k ? k.email || '' : '' },
      gebruiker: { naam: k ? k.naam : '', telefoon: k ? k.telefoon || '' : '', telefoonBuiten: '', email: k ? k.email || '' : '' },
      beheerderBackup: LEEG_CONTACT(),
      installateur: LEEG_CONTACT(),
      onderhouder: { naam: b.naam, telefoon: b.telefoon, telefoonBuiten: '', email: b.email }
    },
    wekelijks: [], extern: [], inspecties: [], afwijkingen: []
  };
}
function zorgLogboek(db, k, o) {
  o.logboek = Object.assign(nieuwLogboek(db, k, o), o.logboek || {});
  ['wekelijks', 'extern', 'inspecties', 'afwijkingen'].forEach(x => { o.logboek[x] = o.logboek[x] || []; });
  ['eigenaar', 'gebruiker', 'beheerderBackup', 'installateur', 'onderhouder'].forEach(x => { o.logboek.contacten[x] = Object.assign(LEEG_CONTACT(), o.logboek.contacten[x] || {}); });
  o.beheerder = Object.assign({ naam: '', telefoon: '', telefoonBuiten: '', email: '' }, o.beheerder || {});
  o.beschikbaarheid = (o.beschikbaarheid || []).map(e => Object.assign({ id: uid(), datum: '', begin: '', einde: '', uren: '', sprinklers: '', soort: 'Overig', omschrijving: '', door: '', rapportId: '' }, e));
  return o.logboek;
}
/* Logboekregel voor een afgerond rapport (TB 80 §7.8.2: het onderhoud wordt door de onderhouder in het logboek genoteerd) */
function logRapport(o, r) {
  if (!o || (o.beschikbaarheid || []).some(e => e.rapportId === r.id)) return;
  const iv = r.onderhoudsType || '';
  o.beschikbaarheid.push({ id: uid(), datum: r.datum, begin: '', einde: '', uren: '', sprinklers: '', soort: /wekelijks/i.test(iv) ? '(Twee)wekelijkse test' : 'Onderhoud', omschrijving: `${iv} uitgevoerd — rapport van onderhoud ${r.nummer}${(r.gebreken || []).filter(g => !g.hersteld).length ? ` (${r.gebreken.filter(g => !g.hersteld).length} open gebrek(en))` : ''}`, door: r.monteur || '', rapportId: r.id });
  o.beschikbaarheid.sort((a, b) => (a.datum + a.begin).localeCompare(b.datum + b.begin));
}

/* ---------- 5 uitgebreide voorbeelden ---------- */
function voorbeeldData() {
  const db = { versie: DATA_VERSIE, instellingen: standaardInstellingen(), sjabloon: standaardSjabloon(), matrixTaken: standaardMatrixTaken(), klanten: [], afspraken: [], rapporten: [] };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const D = n => iso(addDays(today, n));
  const M = db.instellingen.monteurs.map(m => m.naam);
  const E = (...rows) => { const l = []; rows.forEach(([blad, locatie, type, sprinklers]) => l.push(nieuweEenheid(db, l, blad, locatie, { type: type || '', sprinklers: sprinklers || '' }))); return l; };

  const klanten = [
    {
      naam: 'LogiTrans Benelux B.V.', contact: 'Peter van Dijk (facility manager)', telefoon: '0416 - 55 66 77', email: 'facility@logitrans-voorbeeld.nl',
      adres: 'Havenweg 40', postcode: '5145 NJ', plaats: 'Waalwijk', klantnummer: 'K-1001', contract: 'Jaarlijks onderhoud + tweewekelijkse test door beheerder', notities: 'Melden bij de portier, PBM verplicht (veiligheidsschoenen + hesje). Pompkelder via hal 3.',
      object: {
        naam: 'Distributiecentrum DC-2', adres: 'Havenweg 40, 5145 NJ', plaats: 'Waalwijk', vervaldatum: D(-14),
        beheerder: { naam: 'P. van Dijk', telefoon: '06-12345678', email: 'facility@logitrans-voorbeeld.nl' },
        documenten: '• Programma van eisen nr. PvE-2010-118\n• Uitgangspuntendocument nr. UPD-0412\n• Inspectieplan nr. IP-2011-077',
        uitsluitingen: '• Beheer en onderhoud meldinstallatie volgens NEN 2654-1 (door derden)\n• Controles SMC: technische meldingen, brandalarmen, doormeldingen',
        aandachtspunten: '• Stellingen hal 3 in 2024 verhoogd naar 10,5 m; in-rack sprinklers toegevoegd (wijzigingsrapport W-2024-03).',
        installatie: { systeem: 'Sprinklerinstallatie (nat)', ontwerpnorm: 'NEN-EN 12845 + NEN 1073 / FM DS 8-9 (opslag)', gevarenklasse: 'HHS4 (stellingopslag, ST4)', bouwjaar: 2011, aantalSprinklers: 6400, watervoorziening: 'Dubbele voorraadtank 2 × 650 m³', pompen: '1 × elektrisch 7.500 l/min, 1 × diesel 7.500 l/min', doormelding: 'Particuliere alarmcentrale (PAC)', certificaat: 'VBB-2011-04412', inspectie: 'Kiwa FSS', laatsteInspectie: D(-120), beschikbaarheidEis: '99,5' },
        eenheden: E(['b14', 'Buiten — noordzijde', 'Voorraadtank 650 m³'], ['b14', 'Buiten — zuidzijde', 'Voorraadtank 650 m³'], ['b18', 'Pompkelder', 'Dieselpompset 7.500 l/min'], ['b19', 'Pompkelder', 'Elektropompset 7.500 l/min'], ['b23', 'Pompkelder'], ['b26', 'Pompkelder'], ['b27', 'Pompkelder'], ['b28', 'Pompkelder'], ['b28', 'Kleppenhuis (sectieafsluiters)'], ['b30', 'Pompkelder'], ['b31', 'Gevel hal 1'], ['b32', 'Pompkelder'], ['b34', 'Pompkelder + kleppenhuis'], ['b35', 'Kleppenhuis'], ['b39', 'Hal 1', 'DN150', 1650], ['b39', 'Hal 2', 'DN150', 1700], ['b39', 'Hal 3', 'DN150', 1600], ['b39', 'Kantoor/expeditie', 'DN150', 1450], ['b45', 'Hal 1–3 + kantoor'], ['b48', 'Kleppenhuis']),
        beschikbaarheid: [{ datum: D(-200), omschrijving: 'Lekkage sectie natte alarmklep 3 (hal 3) — reparatie', uren: 6, sprinklers: 1600 }, { datum: D(-16), omschrijving: 'Jaarlijks onderhoud natte alarmkleppen 1–4 (per klep buiten bedrijf)', uren: 2, sprinklers: 6400 }]
      }
    },
    {
      naam: 'Hotel De Wolken B.V.', contact: 'Linda Smit (technisch manager)', telefoon: '030 - 234 56 78', email: 'techniek@hoteldewolken-voorbeeld.nl',
      adres: 'Stationsplein 8', postcode: '3511 ED', plaats: 'Utrecht', klantnummer: 'K-1002', contract: 'Jaarlijks onderhoud + tweewekelijkse test door Sprinklertechniek', notities: 'Werkzaamheden in gastenverdiepingen alleen tussen 10:00 en 15:00. Melden bij receptie.',
      object: {
        naam: 'Hotel — 12 bouwlagen + parkeerkelder', adres: 'Stationsplein 8, 3511 ED', plaats: 'Utrecht', vervaldatum: D(150),
        beheerder: { naam: 'L. Smit', telefoon: '06-23456789', email: 'techniek@hoteldewolken-voorbeeld.nl' },
        documenten: '• Programma van eisen nr. PvE-2015-031\n• Basisdocument Brandbeveiliging nr. BDB-2015-09',
        uitsluitingen: '• De componenten van de drinkwateraansluiting inclusief de bacteriologische klep (drinkwaterbedrijf)',
        aandachtspunten: '• Doormelding loopt via de brandmeldinstallatie (BMI) naar de meldkamer.',
        installatie: { systeem: 'Sprinklerinstallatie (nat/droog)', ontwerpnorm: 'NEN-EN 12845 + NEN 1073', gevarenklasse: 'OH1 (hotel), OH2 (parkeerkelder)', bouwjaar: 2016, aantalSprinklers: 2100, watervoorziening: 'Drinkwaternet met breaktank 30 m³ + drukverhoging', pompen: '2 × elektrisch (duty/standby)', doormelding: 'Meldkamer via BMI', certificaat: 'VBB-2016-01877', inspectie: 'Kiwa FSS', laatsteInspectie: D(-200), beschikbaarheidEis: '99,5' },
        eenheden: E(['b13', 'Meterkast niveau -1'], ['b14', 'Technische ruimte -1', 'Breaktank 30 m³'], ['b19', 'Technische ruimte -1', 'Duty'], ['b19', 'Technische ruimte -1', 'Standby'], ['b28', 'Technische ruimte -1'], ['b29', 'Schacht bouwlaag 1–6'], ['b29', 'Schacht bouwlaag 7–12'], ['b30', 'Technische ruimte -1'], ['b32', 'Technische ruimte -1'], ['b34', 'Technische ruimte -1'], ['b35', 'Technische ruimte -1'], ['b39', 'Technische ruimte -1 (hotel)', 'DN100', 1850], ['b40', 'Parkeerkelder -1', 'DN100', 250], ['b44', 'Parkeerkelder -1'], ['b45', 'Hotel + parkeerkelder'], ['b47', 'Parkeerkelder (droge sprinklers)'], ['b48', 'Technische ruimte -1']),
        beschikbaarheid: []
      }
    },
    {
      naam: 'Koelhuis Noord B.V.', contact: 'Ahmed el Amrani (bedrijfsleider)', telefoon: '050 - 345 67 89', email: 'info@koelhuisnoord-voorbeeld.nl',
      adres: 'Vrieslaan 3', postcode: '9723 AB', plaats: 'Groningen', klantnummer: 'K-1003', contract: 'Jaarlijks onderhoud', notities: 'Vriescellen -25 °C: max. 30 min aaneengesloten werken. Thermokleding aanwezig bij receptie.',
      object: {
        naam: 'Koel- en vrieshuis', adres: 'Vrieslaan 3, 9723 AB', plaats: 'Groningen', vervaldatum: D(10),
        beheerder: { naam: 'A. el Amrani', telefoon: '06-34567890', email: 'info@koelhuisnoord-voorbeeld.nl' },
        documenten: '• Programma van eisen nr. PvE-2007-220\n• Uitgangspuntendocument nr. UPD-2007-15', uitsluitingen: '• Sprinklerpompsets (onderhoud door pompleverancier, zie onderaannemers)', aandachtspunten: '• Pre-action sectie vriescel 4 wordt aangestuurd door de BMI (detectie).',
        installatie: { systeem: 'Sprinklerinstallatie met pre-action', ontwerpnorm: 'NEN-EN 12845 + NEN 1073 / CEA 4001', gevarenklasse: 'HHS3 (koel- en vriesopslag)', bouwjaar: 2008, aantalSprinklers: 3200, watervoorziening: 'Voorraadtank 450 m³', pompen: '1 × diesel 5.000 l/min', doormelding: 'PAC + sms beheerder', certificaat: 'VBB-2008-00931', inspectie: 'Kiwa FSS', laatsteInspectie: D(-300), beschikbaarheidEis: '99,0' },
        eenheden: E(['b14', 'Buiten', 'Voorraadtank 450 m³'], ['b18', 'Pomphuis', 'Dieselpompset 5.000 l/min'], ['b28', 'Pomphuis'], ['b30', 'Pomphuis'], ['b32', 'Pomphuis'], ['b33', 'Doorvoeren vriescellen'], ['b34', 'Pomphuis'], ['b35', 'Pomphuis'], ['b39', 'Expeditie/kantoor', 'DN150', 900], ['b40', 'Vriescel 1–3', 'DN150', 1400], ['b41', 'Vriescel 4', 'DN100', 900], ['b44', 'Pomphuis'], ['b45', 'Koel- en vrieshuis'], ['b46', 'Laadperron (antivriessectie)'], ['b47', 'Vriescellen (droge sprinklers)'], ['b48', 'Pomphuis']),
        beschikbaarheid: [{ datum: D(-90), omschrijving: 'Storing compressor droge alarmklep 1 — droog net drukloos', uren: 14, sprinklers: 1400 }]
      }
    },
    {
      naam: 'Vastgoed Centrum Parkeren B.V.', contact: 'Ruud Hendriks (beheerder)', telefoon: '010 - 456 78 90', email: 'beheer@centrumparkeren-voorbeeld.nl',
      adres: 'Kruisplein 21', postcode: '3012 CC', plaats: 'Rotterdam', klantnummer: 'K-1004', contract: 'Jaarlijks + meerjaarlijks onderhoud', notities: 'Sleutel kleppenruimte bij parkeerwachter. Werkzaamheden niveau -3 alleen buiten spits (na 10:00).',
      object: {
        naam: 'Parkeergarage Kruisplein (5 niveaus)', adres: 'Kruisplein 21, 3012 CC', plaats: 'Rotterdam', vervaldatum: D(335),
        beheerder: { naam: 'R. Hendriks', telefoon: '06-45678901', email: 'beheer@centrumparkeren-voorbeeld.nl' },
        documenten: '• Programma van eisen nr. PvE-2003-044', uitsluitingen: '• Geen', aandachtspunten: '• Hoogtebalken ontbreken bij inrit niveau -2 (aanrijdgevaar sprinklers).',
        installatie: { systeem: 'Sprinklerinstallatie (droog)', ontwerpnorm: 'NEN-EN 12845 + NEN 1073', gevarenklasse: 'OH2', bouwjaar: 2004, aantalSprinklers: 2800, watervoorziening: 'Drinkwaternet + druktank 25 m³', pompen: '1 × elektrisch 3.000 l/min', doormelding: 'Meldkamer brandweer via PAC', certificaat: 'VBB-2004-00377', inspectie: 'Kiwa FSS', laatsteInspectie: D(-60), beschikbaarheidEis: '99,5' },
        eenheden: E(['b13', 'Pompruimte niveau 0'], ['b17', 'Pompruimte niveau 0', 'Druktank 25 m³'], ['b19', 'Pompruimte niveau 0', 'Elektropompset 3.000 l/min'], ['b28', 'Pompruimte niveau 0'], ['b30', 'Pompruimte niveau 0'], ['b31', 'Gevel Kruisplein'], ['b32', 'Pompruimte niveau 0'], ['b34', 'Kleppenruimtes'], ['b35', 'Kleppenruimte niveau 0'], ['b40', 'Niveau 0', 'DN150', 1400], ['b40', 'Niveau -3', 'DN150', 1400], ['b44', 'Kleppenruimte niveau 0'], ['b44', 'Kleppenruimte niveau -3'], ['b45', 'Niveau 0 t/m -4'], ['b48', 'Kleppenruimte niveau 0']),
        beschikbaarheid: [{ datum: D(-35), omschrijving: 'Sectieafsluiter droge alarmklep 2 gesloten aangetroffen (tijdsduur onbekend, aangenomen 72 uur)', uren: 72, sprinklers: 1400 }]
      }
    },
    {
      naam: 'Kunststofverwerking Twente B.V.', contact: 'Marieke Oude Egbrink (KAM-coördinator)', telefoon: '074 - 567 89 01', email: 'kam@kunststoftwente-voorbeeld.nl',
      adres: 'Fabrieksstraat 77', postcode: '7553 SL', plaats: 'Hengelo', klantnummer: 'K-1005', contract: 'Jaarlijks onderhoud', notities: 'Werkvergunning aanvragen bij KAM. Productie draait 24/7 — uitschakelen alleen na overleg.',
      object: {
        naam: 'Productiehal + opslag granulaat', adres: 'Fabrieksstraat 77, 7553 SL', plaats: 'Hengelo', vervaldatum: D(20),
        beheerder: { naam: 'M. Oude Egbrink', telefoon: '06-56789012', email: 'kam@kunststoftwente-voorbeeld.nl' },
        documenten: '• Programma van eisen nr. PvE-2018-090\n• Inspectieplan nr. IP-2019-012', uitsluitingen: '• Bemonstering en analyse schuimvormend middel door laboratorium (zie onderaannemers)', aandachtspunten: '• Blusmonitoren buitenopslag granulaat (2 stuks, handbediend).',
        installatie: { systeem: 'Schuimbijmeng-installatie', ontwerpnorm: 'NEN-EN 12845 + NEN-EN 13565-2', gevarenklasse: 'HHP3 / HHS3', bouwjaar: 2019, aantalSprinklers: 4100, watervoorziening: 'Voorraadtank 800 m³', pompen: '1 × elektrisch, 1 × diesel (6.000 l/min)', doormelding: 'PAC + bedrijfsbrandweer', certificaat: 'VBB-2019-02254', inspectie: 'Kiwa FSS', laatsteInspectie: D(-150), beschikbaarheidEis: '99,5' },
        eenheden: E(['b14', 'Buiten', 'Voorraadtank 800 m³'], ['b18', 'Sprinklerhuis', 'Dieselpompset 6.000 l/min'], ['b19', 'Sprinklerhuis', 'Elektropompset 6.000 l/min'], ['b27', 'Sprinklerhuis'], ['b28', 'Sprinklerhuis'], ['b30', 'Sprinklerhuis'], ['b32', 'Sprinklerhuis'], ['b34', 'Sprinklerhuis'], ['b35', 'Sprinklerhuis'], ['b39', 'Productiehal', 'DN200 + schuimbijmenger', 2300], ['b39', 'Opslag granulaat', 'DN150', 1800], ['b45', 'Productiehal + opslag'], ['b48', 'Sprinklerhuis'], ['b52', 'Sprinklerhuis', 'Bladdertank 2.000 l'], ['b53', 'Bladdertank', 'AFFF 3%'], ['b55', 'Sprinklerhuis'], ['b56', 'Productiehal', 'Menger DN200'], ['b57', 'Productiehal'], ['b61', 'Productiehal'], ['b81', 'Buitenopslag granulaat — noord', 'Handbediend'], ['b81', 'Buitenopslag granulaat — zuid', 'Handbediend']),
        beschikbaarheid: []
      }
    }
  ];
  klanten.forEach(k => { const o = k.object; delete k.object; k.id = uid(); o.id = uid(); o.matrix = bouwMatrix(db, o.eenheden); k.objecten = [o]; db.klanten.push(k); zorgLogboek(db, k, o); });
  const KL = db.klanten;
  // matrixhistorie per object
  const zetMatrix = (o, laatst) => o.matrix.forEach(x => { x.laatst = laatst(x); x.volgende = addYears(x.laatst, x.jaren); });
  zetMatrix(KL[0].objecten[0], x => iso(addDays(today, -365 * Math.min(x.jaren - 1, 2) - 30)));
  zetMatrix(KL[1].objecten[0], x => D(-400));
  zetMatrix(KL[2].objecten[0], x => x.jaren <= 3 ? D(-365 * 3 - 20) : D(-800));
  zetMatrix(KL[3].objecten[0], x => D(-365 * 3 + 10));
  zetMatrix(KL[4].objecten[0], x => D(-500));

  const afspraak = (k, dag, start, eind, type, monteur, status, omschrijving, notities) => {
    const a = { id: uid(), klantId: k.id, objectId: k.objecten[0].id, datum: D(dag), start, eind, type, monteur, status, omschrijving, notities: notities || '', rapportId: '' };
    db.afspraken.push(a); return a;
  };
  const alles = (r, st = 'ok') => r.checklist.forEach(s => s.items.forEach(i => { i.status = st; }));
  const zet = (r, sectie, tekst, velden) => {
    for (const s of r.checklist) if (!sectie || s.titel.includes(sectie)) for (const i of s.items) if (i.tekst.includes(tekst)) { Object.assign(i, velden); return i; }
  };
  const ja = (rows, nee = {}) => rows.forEach(x => { x.waarde = nee[x.tekst] ? nee[x.tekst][0] : 'Ja'; x.opmerking = nee[x.tekst] ? nee[x.tekst][1] : ''; });
  const sig = naam => handtekeningSVG(naam);
  const C = db.instellingen.conclusies;
  const gebrek = (categorie, omschrijving, locatie, actie, termijn, actieEigenaar, hersteld) => ({ id: uid(), categorie, omschrijving, locatie, actie, termijn, actieEigenaar: !!actieEigenaar, hersteld: !!hersteld });
  const nieuw = (k, a, type, monteur) => maakRapport(db, { klantId: k.id, objectId: k.objecten[0].id, afspraakId: a.id, type, datum: a.datum, monteur });

  // 1 — LogiTrans: jaarlijks onderhoud, definitief, gebreken
  {
    const a = afspraak(KL[0], -16, '07:30', '16:00', 'Jaarlijks onderhoud', M[0], 'Uitgevoerd', 'Jaarlijks onderhoud incl. capaciteitstest elektro- en dieselpompset', 'Capaciteitstest met gekalibreerde flowmeter; testmeldingen vooraf afstemmen met PAC.');
    const r = nieuw(KL[0], a, 'Jaarlijks onderhoud', M[0]);
    alles(r);
    zet(r, 'Dieselmotor', 'Het 100% debiet punt', { vereist: '7.500 l/min @ 8,5 bar', gemeten: '7.620 l/min @ 8,9 bar' });
    zet(r, 'Dieselmotor', 'Het 150% debiet punt', { vereist: '11.250 l/min @ ≥ 5,9 bar', gemeten: '11.300 l/min @ 6,2 bar' });
    zet(r, 'Dieselmotor', 'Inschakeldruk', { vereist: '6,0 bar', gemeten: '5,8 bar' });
    zet(r, 'Dieselmotor', 'Draaiuren', { vereist: '≥ 26', gemeten: '31', opmerking: 'Afgelopen jaar; tellerstand totaal 412 h' });
    zet(r, 'Dieselmotor', 'Gemeten laadspanning', { status: 'afw', vereist: '≥ 24 V', gemeten: '22,8 V', opmerking: 'Accuset 2 houdt spanning niet vast bij 6 startpogingen' });
    zet(r, 'Elektromotor', 'Het 100% debiet punt', { vereist: '7.500 l/min @ 8,5 bar', gemeten: '7.580 l/min @ 8,8 bar' });
    zet(r, 'Elektromotor', 'Inschakeldruk', { vereist: '6,2 bar', gemeten: '6,2 bar' });
    zet(r, 'Elektromotor', 'Isolatieweerstand', { vereist: '≥ 1 MΩ', gemeten: '>200 MΩ' });
    zet(r, 'Waterreservoir', 'Waterinhoud', { vereist: '650 m³', gemeten: '650 m³' });
    zet(r, 'Jockeypomp', 'In- en uitschakeldruk', { vereist: '7,0 / 7,6 bar', gemeten: '7,0 / 7,6 bar' });
    [1, 2, 3, 4].forEach((k, i) => { k = 'Natte alarmklep ' + k + ','; zet(r, k, 'Druk onder klep', { vereist: '7,4 bar', gemeten: '7,4 bar' }); zet(r, k, 'Druk boven klep', { vereist: '≥ 7,4 bar', gemeten: ['7,6', '7,5', '7,6', '7,4'][i] + ' bar' }); });
    zet(r, 'Natte alarmklep 4,', 'Goede werking vertragingskamer', { status: 'afw', opmerking: 'Waterslagbel trage aanloop (12 s); vertragingskamer gereinigd, nu 6 s' });
    zet(r, 'Leidingnet', 'Beschadiging sprinklers', { status: 'afw', opmerking: 'Hal 2 laaddock 7: 3 sprinklers met verfnevel — direct vervangen' });
    zet(r, 'Reservesprinklers', 'Aantallen', { vereist: '24 (6 typen)', gemeten: '24' });
    zet(r, '(Twee)wekelijkse', 'Manometers', { opmerking: 'Alle manometers afgelezen, conform' });
    ja(r.basisinfo, { 'Nul-opname op locatie': ['n.v.t.', ''] });
    ja(r.samenvatting, { 'Schuimvormend middel en schuimbijmenging in nominale staat': ['n.v.t.', ''], 'Watervoorziening in nominale staat': ['Nee', 'Accuset 2 dieselpomp onvoldoende (zie 7)'] });
    r.werkendeStaat = 'Ja'; r.brandSindsVorige = 'Nee';
    r.gebreken = [
      gebrek('W', 'Startaccuset 2 dieselpompset houdt laadspanning niet vast tijdens 6 startpogingen (22,8 V)', 'Pompkelder', 'Accuset vervangen — offerte volgt', 'Binnen 1 maand', true),
      gebrek('W', 'Opslag binnen 0,5 m onder sprinklers in hal 3, gang 14–16', 'Hal 3', 'Opslaghoogte verlagen; gebruiker geïnstrueerd', 'Direct (gebruiker)', true),
      gebrek('W', '3 sprinklers met verfnevel', 'Hal 2, laaddock 7', 'Vervangen tijdens onderhoud', '—', false, true)
    ];
    r.actiesEigenaar = 'Opdracht verstrekken voor vervanging accuset 2 dieselpompset. Erop toezien dat de vrije ruimte onder sprinklers (≥ 0,5 m) in hal 3 wordt gehandhaafd.';
    r.samenvattingTekst = 'Alle jaarlijkse onderhoudswerkzaamheden zijn uitgevoerd. Beide pompsets leveren het vereiste debiet bij de vereiste druk. De installatie is in werkende staat achtergelaten met alle afsluiters in de juiste stand en geborgd.';
    r.conclusie = C[1].naam; r.materialen = [{ omschrijving: 'Sprinkler K80 68 °C upright', aantal: '3' }, { omschrijving: 'Motorolie 15W-40 (liter)', aantal: '18' }, { omschrijving: 'Filterset dieselmotor (olie, brandstof, lucht)', aantal: '1' }];
    r.onderaannemers = [{ bedrijf: 'Pompservice Brabant B.V.', werkzaamheden: 'Onderhoud dieselmotor volgens fabrikant', datum: a.datum, rapportnummer: 'PSB-26-1187' }];
    r.uren = '8,5'; r.status = 'Definitief'; r.deskundige = M[0]; r.naamKlant = 'P. van Dijk'; r.referentie = 'PO-2026-0815'; r.volgendOnderhoud = D(349);
    r.handtekeningMonteur = sig(M[0]); r.handtekeningKlant = sig('P. van Dijk');
    KL[0].objecten[0].vervaldatum = addYears(r.vervaldatum, 1); KL[0].objecten[0].matrix = clone(r.matrix);
    a.rapportId = r.id; db.rapporten.push(r);
  }
  // 2 — Hotel: tweewekelijkse test, definitief, alles in orde
  {
    const a = afspraak(KL[1], -9, '10:00', '12:00', '(Twee)wekelijkse test en controle', M[1], 'Uitgevoerd', 'Tweewekelijkse test en controle', 'Testmelding vooraf aankondigen bij meldkamer.');
    const r = nieuw(KL[1], a, '(Twee)wekelijkse test en controle', M[1]);
    alles(r);
    zet(r, '', 'Pompkamer: temperatuur', { vereist: '≥ 4 °C', gemeten: '16 °C' });
    zet(r, '', 'systeemdruk boven en onder', { vereist: '≥ 5,0 / 2,0', gemeten: '8,9/5,1 · 2,1/5,1', opmerking: 'Natte alarmklep 1 (boven/onder) · droge alarmklep 1 (lucht/water)' });
    zet(r, '', 'Persluchtvoorziening: functionele test', { vereist: '1,8 / 2,4 bar', gemeten: '1,8 / 2,4 bar' });
    zet(r, '', 'Manometers', { opmerking: 'Afgelezen, conform' });
    zet(r, '', 'Gebouw: ruimtetemperatuur', { vereist: '≥ 4', gemeten: '9', opmerking: 'Gemeten in de parkeerkelder' });
    zet(r, '', 'Drinkwaterleiding: capaciteitstest', { status: 'nvt', opmerking: 'Jaarlijks' });
    ja(r.basisinfo); ja(r.samenvatting, { 'Schuimvormend middel en schuimbijmenging in nominale staat': ['n.v.t.', ''] });
    r.werkendeStaat = 'Ja'; r.brandSindsVorige = 'Nee';
    r.samenvattingTekst = 'Tweewekelijkse test en controle zonder afwijkingen uitgevoerd. Alle alarmen en doormeldingen functioneren. De installatie is in werkende staat achtergelaten.';
    r.conclusie = C[0].naam; r.uren = '2'; r.status = 'Definitief'; r.deskundige = M[0]; r.naamKlant = 'L. Smit'; r.volgendOnderhoud = D(5);
    r.handtekeningMonteur = sig(M[1]); r.handtekeningKlant = sig('L. Smit');
    a.rapportId = r.id; db.rapporten.push(r);
  }
  // 3 — Koelhuis: jaarlijks, concept, gebrek dat niet kan wachten
  {
    const a = afspraak(KL[2], -2, '08:00', '15:30', 'Jaarlijks onderhoud', M[2], 'Uitgevoerd', 'Jaarlijks onderhoud incl. droge en pre-action klep, antivries', 'Thermokleding meenemen.');
    const r = nieuw(KL[2], a, 'Jaarlijks onderhoud', M[2]);
    alles(r);
    zet(r, 'Droge alarmklep 1,', 'Lage druk signalering', { status: 'afw', vereist: '1,4', gemeten: '1,4', opmerking: 'Signalering lokaal OK, maar geen melding bij PAC (doormelding faalt)' });
    zet(r, 'Persluchtvoorziening', 'Lekkage van leidingen', { status: 'afw', opmerking: 'droge alarmklep 1: luchtlekkage 0,3 bar/uur, compressor slaat te vaak aan' });
    zet(r, 'Leidingnet', 'Vorstbeveiligingsmaatregelen', { status: 'afw', opmerking: 'Vriescel 2: ijsvorming rond leiding bij deurdoorvoer' });
    zet(r, 'Antivries', 'Beveiligingstemperatuur; gemeten waarde 1', { vereist: '≤ -30 °C', gemeten: '-31 °C' });
    zet(r, 'Antivries', 'Beveiligingstemperatuur; gemeten waarde 2', { vereist: '≤ -30 °C', gemeten: '-28 °C' });
    zet(r, 'Antivries', 'Homogeniteit', { vereist: '≤ 25', gemeten: '10' });
    zet(r, 'Pre-action alarmklep 1,', 'Lage druk signalering', { vereist: '0,3 bar', gemeten: '0,3 bar' });
    zet(r, 'Dieselmotor', 'Het 100% debiet punt', { vereist: '5.000 l/min @ 9,0 bar', gemeten: '5.050 l/min @ 9,2 bar' });
    ja(r.basisinfo, { 'Nul-opname op locatie': ['Nee', ''] });
    ja(r.samenvatting, { 'Schuimvormend middel en schuimbijmenging in nominale staat': ['n.v.t.', ''], 'Het leidingnet en de alarmkleppen zijn in nominale staat': ['Nee', 'Luchtlekkage droge alarmklep 1, ijsvorming vriescel 2'], 'Brand- en storingsmeldingen en doormeldingen worden correct gesignaleerd en gemeld': ['Nee', 'Lagedrukmelding droge alarmklep 1 komt niet door bij PAC'] });
    r.werkendeStaat = 'Ja'; r.brandSindsVorige = 'Nee';
    r.gebreken = [
      gebrek('N', 'Storingsmelding "luchtdruk laag" droge alarmklep 1 komt niet door bij PAC', 'Pomphuis', 'Doormelding herstellen i.s.m. installateur BMI; tot herstel dagelijkse controle luchtdruk door beheerder', 'Direct', true),
      gebrek('W', 'Luchtlekkage droog leidingnet droge alarmklep 1 (0,3 bar/uur)', 'Vriescel 1–3', 'Lekdetectie uitvoeren en lekkage herstellen', '1 maand', false),
      gebrek('W', 'IJsvorming rond leiding bij deurdoorvoer vriescel 2', 'Vriescel 2', 'Doorvoer afdichten / tracing controleren', '1 maand', false)
    ];
    r.actiesEigenaar = 'Direct opdracht geven tot herstel van de doormelding (BMI-installateur). Tot herstel: dagelijkse controle luchtdruk droge alarmklep 1 en registratie in het logboek.';
    r.samenvattingTekst = 'Jaarlijks onderhoud uitgevoerd. De doormelding van de lagedruksignalering droge alarmklep 1 functioneert niet; de beheerder is hierover direct geïnformeerd.';
    r.conclusie = C[1].naam; r.uren = '7,5';
    r.onderaannemers = [{ bedrijf: 'Noordpomp Service', werkzaamheden: 'Onderhoud dieselpompset', datum: a.datum, rapportnummer: 'NPS-4471' }];
    r.handtekeningMonteur = sig(M[2]);
    a.rapportId = r.id; db.rapporten.push(r);
  }
  // 4 — Parkeergarage: jaarlijks + meerjaarlijks, definitief, niet operationeel aangetroffen
  {
    const a = afspraak(KL[3], -30, '07:00', '17:00', 'Jaarlijks + meerjaarlijks onderhoud', M[0], 'Uitgevoerd', 'Jaarlijks + 3-jaarlijks onderhoud: revisie droge kleppen, full flow test, luchtdichtheid', 'Met 2 monteurs; druktank aftappen vooraf afstemmen.');
    const r = nieuw(KL[3], a, 'Jaarlijks + meerjaarlijks onderhoud', M[0]);
    alles(r);
    zet(r, 'Droge alarmklep 2,', 'Afsluiter in juiste operationele stand', { status: 'afw', opmerking: 'Sectieafsluiter onder droge alarmklep 2 GESLOTEN aangetroffen — direct geopend en geborgd' });
    zet(r, 'Droge alarmklep 2,', 'Test stand signalering', { status: 'afw', opmerking: 'Standbewaking defect: gesloten stand werd niet gesignaleerd' });
    zet(r, 'Droge alarmklep 1,', 'Werking getest door: Op nat geslagen', { vereist: '≤ 60 s', gemeten: '38 s' });
    zet(r, 'Droge alarmklep 2,', 'Werking getest door: Op nat geslagen', { vereist: '≤ 60', gemeten: '44', opmerking: 'Gemeten na openen van de afsluiter' });
    zet(r, 'Leidingnet', 'Beschadiging sprinklers', { status: 'afw', opmerking: 'Niveau -2 rijbaan B: 6 sprinklers beschadigd door aanrijding' });
    zet(r, 'Druktank', 'X-jaarlijkse controle op inwendige', { status: 'afw', opmerking: 'Lichte corrosie onderzijde, coating plaatselijk beschadigd' });
    zet(r, 'Leidingnet', '1 x per 3 jaar controle op luchtdichtheid', { gemeten: a.datum.split('-').reverse().join('-'), opmerking: 'Drukverlies klep 1: 0,05 · klep 2: 0,07 bar/2h (eis ≤ 0,1 bar/2h)' });
    zet(r, 'Drinkwateraansluiting', 'Meting bij nul opbrengst', { vereist: '≥ 4,0 bar', gemeten: '4,8 bar' });
    r.matrix.forEach(x => { if (x.jaren <= 3) { x.laatst = a.datum; x.volgende = addYears(a.datum, x.jaren); x.uitgevoerd = true; } });
    ja(r.basisinfo); ja(r.samenvatting, { 'Schuimvormend middel en schuimbijmenging in nominale staat': ['n.v.t.', ''], 'Het leidingnet en de alarmkleppen zijn in nominale staat': ['Nee', 'Afsluiter droge alarmklep 2 dicht aangetroffen, sprinklers beschadigd'] });
    r.werkendeStaat = 'Ja'; r.brandSindsVorige = 'Nee';
    r.gebreken = [
      gebrek('N', 'Sectieafsluiter droge alarmklep 2 gesloten aangetroffen — niveau -3 was onbeschermd', 'Kleppenruimte niveau -3', 'Afsluiter direct geopend en geborgd; eigenaar en verzekeraar geïnformeerd', 'Direct', true, true),
      gebrek('N', 'Standbewaking sectieafsluiter droge alarmklep 2 defect', 'Kleppenruimte niveau -3', 'Standschakelaar vervangen', 'Binnen 1 week', true),
      gebrek('N', '6 sprinklers beschadigd door aanrijding', 'Niveau -2, rijbaan B', 'Sprinklers vervangen; beschermkorven/hoogtebalk aanbrengen', '2 weken', true),
      gebrek('W', 'Coating druktank plaatselijk beschadigd', 'Pompruimte', 'Coating herstellen', '12 maanden', false)
    ];
    r.actiesEigenaar = 'Verzekeraar informeren over de periode dat niveau -3 onbeschermd was. Opdracht verstrekken voor herstel standbewaking droge alarmklep 2 en vervanging sprinklers. Hoogtebalk bij inrit niveau -2 plaatsen.';
    r.opmerkingen = 'De meerjaarlijkse werkzaamheden (revisie droge kleppen, versnellers, full flow test, luchtdichtheid) zijn uitgevoerd en in de onderhoudsmatrix bijgewerkt.';
    r.samenvattingTekst = 'Tijdens het onderhoud is de sectieafsluiter van droge alarmklep 2 gesloten aangetroffen zonder signalering door een defecte standbewaking. De afsluiter is direct geopend en geborgd. De installatie is in werkende staat achtergelaten met afsluiters in de juiste stand; herstel van de standbewaking en de sprinklers kan niet wachten tot het volgende onderhoud.';
    r.conclusie = C[1].naam;
    r.materialen = [{ omschrijving: 'Revisieset droge alarmklep DN150', aantal: '2' }, { omschrijving: 'Revisieset versneller', aantal: '2' }, { omschrijving: 'Kettingslot + label afsluiter', aantal: '1' }];
    r.uren = '18'; r.status = 'Definitief'; r.deskundige = M[0]; r.naamKlant = 'R. Hendriks'; r.referentie = 'Melding 26-0412'; r.volgendOnderhoud = D(335);
    r.handtekeningMonteur = sig(M[0]); r.handtekeningKlant = sig('R. Hendriks');
    KL[3].objecten[0].matrix = clone(r.matrix);
    a.rapportId = r.id; db.rapporten.push(r);
  }
  // 5 — Kunststof: jaarlijks, vandaag in uitvoering (concept)
  {
    const a = afspraak(KL[4], 0, '08:00', '16:30', 'Jaarlijks onderhoud', M[1], 'Bevestigd', 'Jaarlijks onderhoud incl. schuimmonster, bijmengtest en blusmonitoren', 'Werkvergunning nr. WV-3391 ligt klaar bij KAM.');
    const r = nieuw(KL[4], a, 'Jaarlijks onderhoud', M[1]);
    let n = 0; r.checklist.forEach(s => s.items.forEach(i => { if (n++ < 70) i.status = 'ok'; }));
    zet(r, 'Bladdertank', 'De inhoud', { vereist: '2.000 l', gemeten: '1.980 l' });
    zet(r, 'Bijmengtesten', 'gemeten concentratie', { vereist: '3 (3,0–3,9)', gemeten: '' });
    r.onderaannemers = [{ bedrijf: 'FoamLab Nederland', werkzaamheden: 'Analyse schuimvormend middel (NEN-EN 1568)', datum: '', rapportnummer: 'volgt' }];
    r.referentie = 'WV-3391';
    a.rapportId = r.id; db.rapporten.push(r);
  }
  // maateenheid staat achter het invulveld: eenheid uit voorbeeldwaarden halen
  db.rapporten.forEach(r => r.checklist.forEach(s => s.items.forEach(i => { if (i.kenmerk && i.kenmerk !== 'datum') ['vereist', 'gemeten'].forEach(f => { let v = i[f] || ''; if (i.kenmerk === 'l/min · bar') v = v.replace(/ l\/min @ /, ' / ').replace(/ bar$/, ''); if (v.endsWith(' ' + i.kenmerk)) v = v.slice(0, -i.kenmerk.length - 1); i[f] = v; }); })));
  afspraak(KL[3], 5, '09:00', '12:00', 'Storing / reparatie', M[0], 'Gepland', 'Standbewaking droge alarmklep 2 vervangen + 6 sprinklers', 'Materialen besteld, levering dag van tevoren.');
  afspraak(KL[2], 9, '08:30', '13:00', 'Storing / reparatie', M[2], 'Gepland', 'Lekdetectie droog net droge alarmklep 1 + herstel doormelding', 'Samen met BMI-installateur.');
  afspraak(KL[1], 5, '10:00', '12:00', '(Twee)wekelijkse test en controle', M[1], 'Gepland', 'Tweewekelijkse test', '');
  afspraak(KL[0], 20, '08:00', '12:00', 'Jaarlijks onderhoud dieselpompset', M[2], 'Bevestigd', 'Jaarlijks onderhoud dieselpompset (los van het sprinkleronderhoud)', 'Kies bij rapport maken alleen Dieselpompset 1.');
  afspraak(KL[0], 12, '13:00', '15:00', 'Offerte / opname', M[1], 'Bevestigd', 'Opname uitbreiding hal 4 (nieuwe stellingen)', '');
  afspraak(KL[4], 30, '07:30', '16:00', 'Inwendig leidingonderzoek', M[0], 'Gepland', 'Inwendig leidingonderzoek natte secties (Bijlage 4)', 'Onderzoeksplan versturen naar beheerder.');
  // ---- logboeken vullen (TB 80 Bijlage 1) ----
  const LB = i => KL[i].objecten[0];
  const ev = (i, dag, begin, einde, uren, sprinklers, soort, omschrijving, door) => LB(i).beschikbaarheid.push({ id: uid(), datum: D(dag), begin, einde, uren, sprinklers, soort, omschrijving, door, rapportId: '' });
  const C2 = (naam, telefoon, telefoonBuiten, email) => ({ naam, telefoon, telefoonBuiten, email });
  Object.assign(LB(0).logboek.contacten, { eigenaar: C2('Havenfonds Vastgoed B.V. — dhr. W. Kuipers', '073 - 610 20 30', '06-55443322', 'w.kuipers@havenfonds-voorbeeld.nl'), gebruiker: C2('LogiTrans Benelux B.V. — P. van Dijk', '0416 - 55 66 77', '06-12345678', 'facility@logitrans-voorbeeld.nl'), beheerderBackup: C2('R. Verbeek (teamleider TD)', '0416 - 55 66 80', '06-87654321', 'td@logitrans-voorbeeld.nl'), installateur: C2('Brabant Sprinkler Montage B.V.', '0411 - 22 33 44', '0411 - 22 33 00', 'service@bsm-voorbeeld.nl') });
  LB(0).beheerder.telefoonBuiten = '06-12345678';
  Object.assign(LB(1).logboek.contacten, { eigenaar: C2('Hotel De Wolken B.V. — directie', '030 - 234 56 00', '06-24681357', 'directie@hoteldewolken-voorbeeld.nl'), beheerderBackup: C2('Receptie (24/7) — duty manager', '030 - 234 56 78', '030 - 234 56 78', 'receptie@hoteldewolken-voorbeeld.nl'), installateur: C2('Utrecht Brandbeveiliging B.V.', '030 - 600 70 80', '030 - 600 70 99', 'info@ubb-voorbeeld.nl') });
  Object.assign(LB(2).logboek.contacten, { beheerderBackup: C2('Ploegleider expeditie (dienst)', '050 - 345 67 80', '06-44556677', 'expeditie@koelhuisnoord-voorbeeld.nl'), installateur: C2('Noord Sprinkler Techniek', '050 - 123 45 00', '050 - 123 45 99', 'service@nst-voorbeeld.nl') });
  Object.assign(LB(3).logboek.contacten, { eigenaar: C2('Vastgoed Centrum Parkeren B.V.', '010 - 456 78 90', '06-45678901', 'beheer@centrumparkeren-voorbeeld.nl'), gebruiker: C2('Q-Park exploitatie (parkeerwachter)', '010 - 456 70 00', '010 - 456 70 00', 'kruisplein@parkeren-voorbeeld.nl'), installateur: C2('Rijnmond Sprinklers B.V.', '010 - 300 40 50', '010 - 300 40 59', 'service@rijnmondsprinklers-voorbeeld.nl') });
  Object.assign(LB(4).logboek.contacten, { beheerderBackup: C2('Bedrijfsbrandweer — ploegleider', '074 - 567 89 99', '074 - 567 89 99', 'bbw@kunststoftwente-voorbeeld.nl'), installateur: C2('Oost Brandbeveiliging B.V.', '053 - 480 90 00', '053 - 480 90 10', 'service@oostbb-voorbeeld.nl') });
  // gebeurtenissen (2.1)
  LB(0).beschikbaarheid.forEach(e => { e.soort = /onderhoud/i.test(e.omschrijving) ? 'Onderhoud' : 'Reparatie'; e.door = /onderhoud/i.test(e.omschrijving) ? M[0] : 'Brabant Sprinkler Montage'; e.begin = /onderhoud/i.test(e.omschrijving) ? '08:00' : '09:30'; e.einde = /onderhoud/i.test(e.omschrijving) ? '10:00' : '15:30'; });
  ev(0, -140, '14:10', '14:25', 0.25, '', 'Brand / alarm', 'Loos brandalarm hal 2 door aanrijding sprinkler door heftruck; sprinkler vervangen, installatie direct weer in bedrijf', 'P. van Dijk');
  ev(0, -60, '07:30', '07:45', '', '', '(Twee)wekelijkse test', 'Wekelijkse test pompsets en alarmkleppen door beheerder, geen bijzonderheden', 'P. van Dijk');
  ev(1, -45, '10:00', '12:30', 2.5, 250, 'Buitenbedrijfstelling', 'Droge sectie parkeerkelder buiten bedrijf voor vervanging compressor-drukschakelaar (kennisgeving buitenbedrijfstelling getekend retour)', M[2]);
  ev(1, -45, '12:30', '12:45', '', '', 'Reparatie', 'Drukschakelaar compressor vervangen, sectie weer op druk en in bedrijf', M[2]);
  LB(2).beschikbaarheid.forEach(e => { e.soort = 'Storing'; e.begin = '18:00'; e.einde = '08:00'; e.door = 'A. el Amrani'; });
  ev(2, -89, '08:00', '10:30', '', '', 'Reparatie', 'Compressor droge alarmklep 1 gereviseerd, net weer op luchtdruk', 'Noord Sprinkler Techniek');
  ev(2, -2, '08:15', '15:00', 1.5, 1400, 'Onderhoud', 'Jaarlijks onderhoud; droge alarmklep 1 tijdens test op nat geslagen en weer drooggezet', M[2]);
  LB(3).beschikbaarheid.forEach(e => { e.soort = 'Storing'; e.door = M[0]; e.omschrijving += ' — aangetroffen tijdens onderhoud, direct geopend en geborgd'; });
  ev(3, -30, '07:00', '17:00', 8, 1400, 'Onderhoud', 'Jaarlijks + 3-jaarlijks onderhoud: revisie droge alarmkleppen 1 en 2 (per klep buiten bedrijf)', M[0]);
  ev(4, -20, '06:00', '06:40', '', '', 'Inspectie', 'Controle bedrijfsbrandweer na onweer: geen bijzonderheden', 'Bedrijfsbrandweer');
  // (twee)wekelijkse tests (2.3)
  const wk = (i, n, stap, door, res) => { for (let j = n; j >= 1; j--) LB(i).logboek.wekelijks.push({ id: uid(), datum: D(-j * stap), door, resultaat: 'In orde', bijzonderheden: '' }); if (res) Object.assign(LB(i).logboek.wekelijks[LB(i).logboek.wekelijks.length - res[0]], res[1]); };
  wk(0, 10, 7, 'P. van Dijk', [4, { resultaat: 'Afwijking', bijzonderheden: 'Dieselpomp startte pas bij 2e startpoging; gemeld aan onderhouder' }]);
  wk(1, 6, 14, M[1]);
  wk(2, 8, 7, 'A. el Amrani', [2, { resultaat: 'Afwijking', bijzonderheden: 'Luchtdruk droge alarmklep 1 te laag (1,2 bar), compressor bijgeschakeld' }]);
  wk(3, 6, 14, 'R. Hendriks', [3, { resultaat: 'Afwijking', bijzonderheden: 'Stand sectieafsluiter niet gecontroleerd (sleutel kleppenruimte -3 niet beschikbaar)' }]);
  wk(4, 8, 7, 'Bedrijfsbrandweer');
  // externe rapportages (2.4), inspecties (2.5), onderbouwingen van afwijkingen (2.6)
  LB(0).logboek.extern.push({ id: uid(), datum: D(-16), bedrijf: 'Pompservice Brabant B.V.', omschrijving: 'Onderhoud dieselmotor volgens fabrikant', rapportnummer: 'PSB-26-1187' });
  LB(2).logboek.extern.push({ id: uid(), datum: D(-2), bedrijf: 'Noordpomp Service', omschrijving: 'Onderhoud dieselpompset', rapportnummer: 'NPS-4471' });
  LB(4).logboek.extern.push({ id: uid(), datum: D(-200), bedrijf: 'FoamLab Nederland', omschrijving: 'Analyse schuimvormend middel (NEN-EN 1568)', rapportnummer: 'FL-25-0932' });
  KL.forEach((k, i) => { const o = LB(i); o.logboek.inspecties.push({ id: uid(), datum: o.installatie.laatsteInspectie, instelling: o.installatie.inspectie, rapportnummer: 'FSS-' + o.installatie.certificaat.slice(4, 8) + '-' + String(1000 + i * 137), resultaat: i === 3 ? 'Met tekortkomingen' : 'Goedgekeurd', opmerking: i === 3 ? 'Hoogtebalk inrit niveau -2 ontbreekt; herinspectie niet nodig' : '' }); });
  LB(0).logboek.afwijkingen.push({ id: uid(), datum: '2024-03-12', afwijking: 'Alarmbel (waterslagbel) hal 3 is losgekoppeld', onderbouwing: 'Alarm wordt via PAC en flitslichten hal 3 gegeven; door de brandweer geaccepteerd (brief d.d. 12-03-2024)', akkoord: 'Brandweer Midden- en West-Brabant' });
  LB(1).logboek.afwijkingen.push({ id: uid(), datum: '2016-06-01', afwijking: 'In afwijking van het basisontwerp worden de liften bij brandalarm niet aangestuurd', onderbouwing: 'Bij oplevering akkoord bevonden door de brandweer (zie brief d.d. 01-06-2016)', akkoord: 'Veiligheidsregio Utrecht' });
  LB(3).logboek.afwijkingen.push({ id: uid(), datum: D(-35), afwijking: 'Sectieafsluiter droge alarmklep 2 gesloten aangetroffen, tijdsduur onbekend (72 uur aangenomen)', onderbouwing: 'Tnb conservatief op 72 uur gesteld; verzekeraar geïnformeerd. Tnb > 144 h niet overschreden.', akkoord: 'R. Hendriks (beheerder)' });
  // afgeronde rapporten in het logboek noteren
  db.rapporten.filter(r => r.status === 'Definitief').forEach(r => logRapport(db.klanten.find(k => k.id === r.klantId).objecten[0], r));
  KL.forEach((k, i) => LB(i).beschikbaarheid.sort((a, b) => (a.datum + a.begin).localeCompare(b.datum + b.begin)));
  return db;
}

/* Eenvoudige "handtekening" als SVG-afbeelding voor de voorbeelden */
function handtekeningSVG(naam) {
  const pts = []; let x = 10; const seed = [...naam].reduce((a, c) => a + c.charCodeAt(0), 0);
  for (let i = 0; i < 14; i++) { x += 14 + ((seed * (i + 3)) % 9); pts.push(`${x},${40 + Math.sin(i * 1.7 + seed) * 18}`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="80"><path d="M10,50 ${pts.map(p => 'T ' + p).join(' ')}" fill="none" stroke="#1a2a6c" stroke-width="2.2" stroke-linecap="round"/><text x="12" y="76" font-family="Segoe Script, cursive" font-size="12" fill="#1a2a6c">${naam}</text></svg>`;
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}
