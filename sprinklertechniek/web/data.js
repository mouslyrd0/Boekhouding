/* Standaardinstellingen, TB 80-2025-sjabloon en voorbeeldgegevens.
   Alles hieronder is in de app zelf aan te passen via Instellingen. */
'use strict';

const DATA_VERSIE = 2;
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
      { naam: 'Jaarlijks onderhoud', intervallen: 'W,J' },
      { naam: 'Jaarlijks + meerjaarlijks onderhoud', intervallen: 'W,J,MJ' },
      { naam: '(Twee)wekelijkse test en controle', intervallen: 'W' },
      { naam: 'Storing / reparatie', intervallen: '' }
    ],
    componenten: [
      { code: 'dwl', naam: 'Drinkwateraansluiting', groep: 'Watervoorraad' },
      { code: 'reservoir', naam: 'Waterreservoir (tank, reservoir, kelder)', groep: 'Watervoorraad' },
      { code: 'openwater', naam: 'Open water', groep: 'Watervoorraad' },
      { code: 'bassin', naam: 'Bassin', groep: 'Watervoorraad' },
      { code: 'druktank', naam: 'Druktank', groep: 'Watervoorraad' },
      { code: 'diesel', naam: 'Dieselmotor gedreven pompset', groep: 'Pompen & pompkamer' },
      { code: 'nsa', naam: 'Noodstroomaggregaat', groep: 'Pompen & pompkamer' },
      { code: 'elektro', naam: 'Elektromotor gedreven pompset', groep: 'Pompen & pompkamer' },
      { code: 'onderwater', naam: 'Onderwaterpomp', groep: 'Pompen & pompkamer' },
      { code: 'bron', naam: 'Bronpomp', groep: 'Pompen & pompkamer' },
      { code: 'drukregel', naam: 'Drukregelklep / overdrukklep / overstortklep', groep: 'Pompen & pompkamer' },
      { code: 'jockey', naam: 'Jockeypomp', groep: 'Pompen & pompkamer' },
      { code: 'vuilwater', naam: 'Vuilwaterpomp en -put', groep: 'Pompen & pompkamer' },
      { code: 'priming', naam: 'Vulinrichting (primingtank)', groep: 'Pompen & pompkamer' },
      { code: 'flowmeter', naam: 'Flowmeter', groep: 'Pompen & pompkamer' },
      { code: 'flowswitch', naam: 'Stromingsschakelaar(s)', groep: 'Pompen & pompkamer' },
      { code: 'bwa', naam: 'Brandweer- en vulaansluiting', groep: 'Pompen & pompkamer' },
      { code: 'tracing', naam: 'Lintverwarming (tracing)', groep: 'Pompen & pompkamer' },
      { code: 'grond', naam: 'Grondleidingnet', groep: 'Grondleidingnet' },
      { code: 'grondafsl', naam: 'Ondergrondse afsluiters', groep: 'Grondleidingnet' },
      { code: 'hydrant', naam: 'Hydranten', groep: 'Grondleidingnet' },
      { code: 'gestuurd', naam: 'Gestuurde afsluiter(s)', groep: 'Alarmkleppen & leidingnet' },
      { code: 'perslucht', naam: 'Persluchtvoorziening', groep: 'Alarmkleppen & leidingnet' },
      { code: 'antivries', naam: 'Antivries', groep: 'Alarmkleppen & leidingnet' },
      { code: 'sprtest', naam: 'Sprinklers voor vervanging/test (droog, moeder, pre-action, ≥163 °C, corrosief)', groep: 'Alarmkleppen & leidingnet' },
      { code: 'meld', naam: 'Meldinstallatie', groep: 'Meld- en doormeldinstallatie' },
      { code: 'svmtank', naam: 'Schuimvoorraadtank (atmosferisch)', groep: 'Schuim' },
      { code: 'bladder', naam: 'Bladdertank', groep: 'Schuim' },
      { code: 'schuim', naam: 'Schuimbijmenging (concentraat, menger, leidingwerk)', groep: 'Schuim' },
      { code: 'schuimpomp', naam: 'Schuimpomp', groep: 'Schuim' },
      { code: 'schuimspr', naam: 'Schuimsprinklers', groep: 'Schuim' },
      { code: 'schuimpot', naam: 'Schuimpot (pourer)', groep: 'Schuim' },
      { code: 'lichtschuim', naam: 'Lichtschuim', groep: 'Schuim' },
      { code: 'ldwm', naam: 'Lage druk watermist', groep: 'Watermist' },
      { code: 'hdwm', naam: 'Hoge druk watermist', groep: 'Watermist' },
      { code: 'monitor', naam: 'Blusmonitoren', groep: 'Blusmonitoren' }
    ],
    kleptypen: [
      { code: 'nat', naam: 'Natte alarmklep' },
      { code: 'droog', naam: 'Droge alarmklep' },
      { code: 'preaction', naam: 'Pre-action alarmklep' },
      { code: 'deluge', naam: 'Deluge alarmklep' }
    ],
    systeemTypes: ['Sprinklerinstallatie (nat)', 'Sprinklerinstallatie (droog)', 'Sprinklerinstallatie (nat/droog)', 'Sprinklerinstallatie met pre-action', 'Watersproei-installatie (deluge)', 'Schuimbijmeng-installatie', 'Zwaarschuim-installatie', 'Middelschuim-installatie', 'Lichtschuim-installatie', 'Lage druk watermistinstallatie', 'Hoge druk watermistinstallatie', 'Bluswaterleidingsysteem met hydranten', 'Blusmonitoren'],
    categorieen: [
      { code: 'W', naam: 'Kan wachten tot het volgende onderhoud', kort: 'Kan wachten', kleur: '#c27a00', termijn: 'Volgend onderhoud' },
      { code: 'N', naam: 'Kan niet wachten tot het volgende onderhoud', kort: 'Kan niet wachten', kleur: '#b3121b', termijn: 'Direct' }
    ],
    conclusies: [
      { naam: 'De onderhouden delen van de VBB-installatie bevinden zich in nominale staat', kleur: '#1f7a3d' },
      { naam: 'De VBB-installatie is operationeel, met uitzondering van de onder 7 en 8 genoemde gebreken', kleur: '#c27a00' },
      { naam: 'De VBB-installatie is niet (volledig) operationeel — direct actie vereist', kleur: '#b3121b' }
    ]
  };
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
    id: 'w', nr: '', titel: '(Twee)wekelijkse test en controle', groep: 'Test en controle (TB 80 hoofdstuk 6 en 8)', comp: '', perKlep: false,
    notitie: 'Alle (twee)wekelijkse taken worden ook tijdens het jaarlijks onderhoud door de onderhouder uitgevoerd.',
    items: W.map(([t, c, s], i) => ({ id: 'w-' + (i + 1), nr: String(i + 1), sub: '', tekst: t, soort: s || 'c', interval: 'W', comp: c }))
  };
}
function signaleringSectie() {
  return {
    id: 's7', nr: '', titel: 'Signalering, alarmering en sturing', groep: 'Meldinstallatie en doormeldinstallatie', comp: '', perKlep: false, notitie: 'TB 80-2025 hoofdstuk 8 en 9 (7.1–7.5)',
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
  return [wekelijkseSectie(), ...bladen];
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
    ['Dieselmotor gedreven pompset', "Nikkel-cadmium accu's: vervangen (10/15 jaar)", 10, '2.4', ''],
    ['Onderwaterpomp', 'Visuele controle van de buitenzijde van de onderwaterpomp', 3, '2.18', 'onderwater'],
    ['Flowmeter', 'Bij schuimbijmengsystemen: kalibratie', 2, '6.8', 'schuim'],
    ['Hoofdkeerkleppen', 'Inwendig onderhoud', 3, '2.9', ''],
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

/* ---------- opbouw rapport ---------- */
function heeftComp(obj, codes) {
  if (!codes) return true;
  const comp = (obj && obj.installatie && obj.installatie.comp) || {};
  const kl = (obj && obj.kleppen) || [];
  return codes.split(',').map(s => s.trim()).some(c => comp[c] || kl.some(k => k.soort === c));
}
function bouwChecklist(db, typeNaam, obj) {
  const t = db.instellingen.onderhoudsTypen.find(x => x.naam === typeNaam);
  const codes = (t ? t.intervallen : 'W,J').split(',').map(s => s.trim()).filter(Boolean);
  const kleppen = (obj && obj.kleppen) || [];
  const out = [];
  const kopie = (sec, label) => {
    const items = sec.items.filter(it => codes.includes(it.interval) && heeftComp(obj, it.comp))
      .map(it => ({ id: uid(), bron: it.id, nr: it.nr, sub: it.sub || '', tekst: it.tekst, soort: it.soort || 'c', interval: it.interval, status: '', vereist: '', gemeten: '', opmerking: '' }));
    if (sec.id === 'w') items.forEach((x, n) => { x.nr = String(n + 1); });
    if (items.length) out.push({ id: uid(), bron: sec.id, nr: sec.nr, titel: sec.titel + (label ? ' — ' + label : ''), groep: sec.groep, notitie: sec.notitie || '', items });
  };
  db.sjabloon.forEach(sec => {
    if (sec.perKlep) kleppen.filter(k => k.soort === sec.comp).forEach(k => kopie(sec, [k.nr, k.locatie].filter(Boolean).join(' · ')));
    else if (heeftComp(obj, sec.comp)) kopie(sec);
  });
  return out;
}
function bouwMatrix(db, obj) {
  return (db.matrixTaken || standaardMatrixTaken()).filter(t => heeftComp(obj, t.comp))
    .map(t => ({ id: uid(), component: t.component, taak: t.taak, jaren: t.jaren, verwijzing: t.verwijzing, laatst: '', volgende: '', uitgevoerd: false }));
}
function volgendRapportNummer(db, datum) {
  const jaar = (datum || iso(new Date())).slice(0, 4);
  const pre = `${db.instellingen.rapport.prefix}-${jaar}-`;
  const max = db.rapporten.filter(r => (r.nummer || '').startsWith(pre))
    .reduce((m, r) => Math.max(m, parseInt(r.nummer.slice(pre.length)) || 0), 0);
  return pre + String(max + 1).padStart(3, '0');
}
function maakRapport(db, { klantId, objectId, afspraakId, type, datum, monteur }) {
  const klant = db.klanten.find(k => k.id === klantId);
  const obj = klant && klant.objecten.find(o => o.id === objectId);
  datum = datum || iso(new Date());
  const S = db.instellingen;
  const m = S.monteurs.find(x => x.naam === monteur) || {};
  const t = S.onderhoudsTypen.find(x => x.naam === type);
  const iv = (t ? t.intervallen : '').split(',');
  const uitgevoerd = [iv.includes('W') && !iv.includes('J') ? '(Twee)wekelijkse test en controle' : '', iv.includes('J') ? 'Alle (twee)wekelijkse en jaarlijkse onderhoudswerkzaamheden' : '', iv.includes('MJ') ? 'Meerjaarlijkse onderhoudswerkzaamheden volgens de onderhoudsmatrix (Deel B)' : ''].filter(Boolean);
  // vorige rapport van dit object → matrix overnemen
  const vorige = db.rapporten.filter(r => r.objectId === objectId).sort((a, b) => b.datum.localeCompare(a.datum))[0];
  const matrix = obj && obj.matrix && obj.matrix.length ? clone(obj.matrix) : (vorige ? clone(vorige.matrix) : bouwMatrix(db, obj));
  matrix.forEach(x => { x.id = uid(); x.uitgevoerd = false; });
  return {
    id: uid(), nummer: volgendRapportNummer(db, datum), klantId, objectId, afspraakId: afspraakId || '',
    datum, monteur: monteur || '', functie: m.functie || '', deskundige: '', onderhoudsType: type, status: 'Concept', uren: '', referentie: '',
    vervaldatum: obj ? obj.vervaldatum || '' : '', volgendOnderhoud: '',
    beheerder: obj ? clone(obj.beheerder || {}) : {},
    installatie: obj ? clone(obj.installatie) : { comp: {} },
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
    checklist: bouwChecklist(db, type, obj),
    materialen: [],
    handtekeningMonteur: '', naamKlant: '', handtekeningKlant: '',
    aangemaakt: new Date().toISOString()
  };
}

/* ---------- 5 uitgebreide voorbeelden ---------- */
function voorbeeldData() {
  const db = { versie: DATA_VERSIE, instellingen: standaardInstellingen(), sjabloon: standaardSjabloon(), matrixTaken: standaardMatrixTaken(), klanten: [], afspraken: [], rapporten: [] };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const D = n => iso(addDays(today, n));
  const M = db.instellingen.monteurs.map(m => m.naam);
  const K = (n, soort, type, locatie, sprinklers) => ({ id: uid(), nr: n, soort, type, locatie, sprinklers });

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
        installatie: { systeem: 'Sprinklerinstallatie (nat)', ontwerpnorm: 'NEN-EN 12845 + NEN 1073 / FM DS 8-9 (opslag)', gevarenklasse: 'HHS4 (stellingopslag, ST4)', bouwjaar: 2011, aantalSprinklers: 6400, watervoorziening: 'Dubbele voorraadtank 2 × 650 m³', pompen: '1 × elektrisch 7.500 l/min, 1 × diesel 7.500 l/min', doormelding: 'Particuliere alarmcentrale (PAC)', certificaat: 'VBB-2011-04412', inspectie: 'Kiwa FSS', laatsteInspectie: D(-120), beschikbaarheidEis: '99,5', comp: { reservoir: true, diesel: true, elektro: true, jockey: true, flowmeter: true, bwa: true, meld: true, priming: true } },
        kleppen: [K('K1', 'nat', 'Natte alarmklep DN150', 'Kleppenhuis — Hal 1', 1650), K('K2', 'nat', 'Natte alarmklep DN150', 'Kleppenhuis — Hal 2', 1700), K('K3', 'nat', 'Natte alarmklep DN150', 'Kleppenhuis — Hal 3', 1600), K('K4', 'nat', 'Natte alarmklep DN150', 'Kleppenhuis — Kantoor/expeditie', 1450)],
        beschikbaarheid: [{ datum: D(-200), omschrijving: 'Lekkage sectie K3 — reparatie', uren: 6, sprinklers: 1600 }, { datum: D(-16), omschrijving: 'Jaarlijks onderhoud K1–K4 (per klep buiten bedrijf)', uren: 2, sprinklers: 6400 }]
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
        installatie: { systeem: 'Sprinklerinstallatie (nat/droog)', ontwerpnorm: 'NEN-EN 12845 + NEN 1073', gevarenklasse: 'OH1 (hotel), OH2 (parkeerkelder)', bouwjaar: 2016, aantalSprinklers: 2100, watervoorziening: 'Drinkwaternet met breaktank 30 m³ + drukverhoging', pompen: '2 × elektrisch (duty/standby)', doormelding: 'Meldkamer via BMI', certificaat: 'VBB-2016-01877', inspectie: 'Kiwa FSS', laatsteInspectie: D(-200), beschikbaarheidEis: '99,5', comp: { dwl: true, reservoir: true, elektro: true, perslucht: true, flowswitch: true, meld: true, sprtest: true } },
        kleppen: [K('K1', 'nat', 'Natte alarmklep DN100', 'Technische ruimte -1', 1850), K('K2', 'droog', 'Droge alarmklep DN100', 'Parkeerkelder -1', 250)],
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
        installatie: { systeem: 'Sprinklerinstallatie met pre-action', ontwerpnorm: 'NEN-EN 12845 + NEN 1073 / CEA 4001', gevarenklasse: 'HHS3 (koel- en vriesopslag)', bouwjaar: 2008, aantalSprinklers: 3200, watervoorziening: 'Voorraadtank 450 m³', pompen: '1 × diesel 5.000 l/min', doormelding: 'PAC + sms beheerder', certificaat: 'VBB-2008-00931', inspectie: 'Kiwa FSS', laatsteInspectie: D(-300), beschikbaarheidEis: '99,0', comp: { reservoir: true, diesel: true, perslucht: true, antivries: true, tracing: true, meld: true, sprtest: true } },
        kleppen: [K('K1', 'nat', 'Natte alarmklep DN150', 'Pomphuis — expeditie/kantoor', 900), K('K2', 'droog', 'Droge alarmklep DN150', 'Pomphuis — vriescel 1-3', 1400), K('K3', 'preaction', 'Pre-action klep DN100', 'Pomphuis — vriescel 4', 900)],
        beschikbaarheid: [{ datum: D(-90), omschrijving: 'Storing compressor K2 — droog net drukloos', uren: 14, sprinklers: 1400 }]
      }
    },
    {
      naam: 'Vastgoed Centrum Parkeren B.V.', contact: 'Ruud Hendriks (beheerder)', telefoon: '010 - 456 78 90', email: 'beheer@centrumparkeren-voorbeeld.nl',
      adres: 'Kruisplein 21', postcode: '3012 CC', plaats: 'Rotterdam', klantnummer: 'K-1004', contract: 'Jaarlijks + meerjaarlijks onderhoud', notities: 'Sleutel kleppenruimte bij parkeerwachter. Werkzaamheden niveau -3 alleen buiten spits (na 10:00).',
      object: {
        naam: 'Parkeergarage Kruisplein (5 niveaus)', adres: 'Kruisplein 21, 3012 CC', plaats: 'Rotterdam', vervaldatum: D(335),
        beheerder: { naam: 'R. Hendriks', telefoon: '06-45678901', email: 'beheer@centrumparkeren-voorbeeld.nl' },
        documenten: '• Programma van eisen nr. PvE-2003-044', uitsluitingen: '• Geen', aandachtspunten: '• Hoogtebalken ontbreken bij inrit niveau -2 (aanrijdgevaar sprinklers).',
        installatie: { systeem: 'Sprinklerinstallatie (droog)', ontwerpnorm: 'NEN-EN 12845 + NEN 1073', gevarenklasse: 'OH2', bouwjaar: 2004, aantalSprinklers: 2800, watervoorziening: 'Drinkwaternet + druktank 25 m³', pompen: '1 × elektrisch 3.000 l/min', doormelding: 'Meldkamer brandweer via PAC', certificaat: 'VBB-2004-00377', inspectie: 'Kiwa FSS', laatsteInspectie: D(-60), beschikbaarheidEis: '99,5', comp: { dwl: true, druktank: true, elektro: true, perslucht: true, bwa: true, meld: true } },
        kleppen: [K('K1', 'droog', 'Droge alarmklep DN150', 'Kleppenruimte niveau 0', 1400), K('K2', 'droog', 'Droge alarmklep DN150', 'Kleppenruimte niveau -3', 1400)],
        beschikbaarheid: [{ datum: D(-35), omschrijving: 'Sectieafsluiter K2 gesloten aangetroffen (tijdsduur onbekend, aangenomen 72 uur)', uren: 72, sprinklers: 1400 }]
      }
    },
    {
      naam: 'Kunststofverwerking Twente B.V.', contact: 'Marieke Oude Egbrink (KAM-coördinator)', telefoon: '074 - 567 89 01', email: 'kam@kunststoftwente-voorbeeld.nl',
      adres: 'Fabrieksstraat 77', postcode: '7553 SL', plaats: 'Hengelo', klantnummer: 'K-1005', contract: 'Jaarlijks onderhoud', notities: 'Werkvergunning aanvragen bij KAM. Productie draait 24/7 — uitschakelen alleen na overleg.',
      object: {
        naam: 'Productiehal + opslag granulaat', adres: 'Fabrieksstraat 77, 7553 SL', plaats: 'Hengelo', vervaldatum: D(20),
        beheerder: { naam: 'M. Oude Egbrink', telefoon: '06-56789012', email: 'kam@kunststoftwente-voorbeeld.nl' },
        documenten: '• Programma van eisen nr. PvE-2018-090\n• Inspectieplan nr. IP-2019-012', uitsluitingen: '• Bemonstering en analyse schuimvormend middel door laboratorium (zie onderaannemers)', aandachtspunten: '• Blusmonitoren buitenopslag granulaat (2 stuks, handbediend).',
        installatie: { systeem: 'Schuimbijmeng-installatie', ontwerpnorm: 'NEN-EN 12845 + NEN-EN 13565-2', gevarenklasse: 'HHP3 / HHS3', bouwjaar: 2019, aantalSprinklers: 4100, watervoorziening: 'Voorraadtank 800 m³', pompen: '1 × elektrisch, 1 × diesel (6.000 l/min)', doormelding: 'PAC + bedrijfsbrandweer', certificaat: 'VBB-2019-02254', inspectie: 'Kiwa FSS', laatsteInspectie: D(-150), beschikbaarheidEis: '99,5', comp: { reservoir: true, elektro: true, diesel: true, bladder: true, schuim: true, flowmeter: true, monitor: true, meld: true } },
        kleppen: [K('K1', 'nat', 'Natte alarmklep DN200 + schuimbijmenger', 'Sprinklerhuis', 2300), K('K2', 'nat', 'Natte alarmklep DN150', 'Sprinklerhuis', 1800)],
        beschikbaarheid: []
      }
    }
  ];
  klanten.forEach(k => { const o = k.object; delete k.object; k.id = uid(); o.id = uid(); o.matrix = bouwMatrix(db, o); k.objecten = [o]; db.klanten.push(k); });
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
    zet(r, 'Dieselmotor', 'Draaiuren', { vereist: '≥ 26 h/jaar', gemeten: '412 h (totaal)' });
    zet(r, 'Dieselmotor', 'Gemeten laadspanning', { status: 'afw', vereist: '≥ 24 V', gemeten: '22,8 V', opmerking: 'Accuset 2 houdt spanning niet vast bij 6 startpogingen' });
    zet(r, 'Elektromotor', 'Het 100% debiet punt', { vereist: '7.500 l/min @ 8,5 bar', gemeten: '7.580 l/min @ 8,8 bar' });
    zet(r, 'Elektromotor', 'Inschakeldruk', { vereist: '6,2 bar', gemeten: '6,2 bar' });
    zet(r, 'Elektromotor', 'Isolatieweerstand', { vereist: '≥ 1 MΩ', gemeten: '>200 MΩ' });
    zet(r, 'Waterreservoir', 'Waterinhoud', { vereist: '2 × 650 m³', gemeten: '2 × 650 m³' });
    zet(r, 'Jockeypomp', 'In- en uitschakeldruk', { vereist: '7,0 / 7,6 bar', gemeten: '7,0 / 7,6 bar' });
    ['K1', 'K2', 'K3', 'K4'].forEach((k, i) => { zet(r, k, 'Druk onder klep', { vereist: '7,4 bar', gemeten: '7,4 bar' }); zet(r, k, 'Druk boven klep', { vereist: '≥ 7,4 bar', gemeten: ['7,6', '7,5', '7,6', '7,4'][i] + ' bar' }); });
    zet(r, 'K4', 'Goede werking vertragingskamer', { status: 'afw', opmerking: 'Waterslagbel trage aanloop (12 s); vertragingskamer gereinigd, nu 6 s' });
    zet(r, 'Leidingnet', 'Beschadiging sprinklers', { status: 'afw', opmerking: 'Hal 2 laaddock 7: 3 sprinklers met verfnevel — direct vervangen' });
    zet(r, 'Reservesprinklers', 'Aantallen', { vereist: '24 (6 typen)', gemeten: '24' });
    zet(r, '(Twee)wekelijkse', 'Manometers', { vereist: '—', gemeten: 'Afgelezen, conform' });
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
    zet(r, '', 'systeemdruk boven en onder', { vereist: 'K1 ≥ 5,0 / K2 lucht 2,0 bar', gemeten: 'K1 8,9/5,1 · K2 2,1/5,1 bar' });
    zet(r, '', 'Persluchtvoorziening: functionele test', { vereist: '1,8 / 2,4 bar', gemeten: '1,8 / 2,4 bar' });
    zet(r, '', 'Manometers', { vereist: '—', gemeten: 'Conform' });
    zet(r, '', 'Gebouw: ruimtetemperatuur', { vereist: '≥ 4 °C', gemeten: '9 °C (parkeerkelder)' });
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
    zet(r, 'K2', 'Lage druk signalering', { status: 'afw', vereist: '1,4 bar', gemeten: 'Geen melding bij PAC', opmerking: 'Signalering lokaal OK, doormelding naar PAC faalt' });
    zet(r, 'Persluchtvoorziening', 'Lekkage van leidingen', { status: 'afw', opmerking: 'K2: luchtlekkage 0,3 bar/uur, compressor slaat te vaak aan' });
    zet(r, 'Leidingnet', 'Vorstbeveiligingsmaatregelen', { status: 'afw', opmerking: 'Vriescel 2: ijsvorming rond leiding bij deurdoorvoer' });
    zet(r, 'Antivries', 'Beveiligingstemperatuur; gemeten waarde 1', { vereist: '≤ -30 °C', gemeten: '-31 °C' });
    zet(r, 'Antivries', 'Beveiligingstemperatuur; gemeten waarde 2', { vereist: '≤ -30 °C', gemeten: '-28 °C' });
    zet(r, 'Antivries', 'Homogeniteit', { vereist: '≤ 25%', gemeten: '10%' });
    zet(r, 'K3', 'Lage druk signalering', { vereist: '0,3 bar', gemeten: '0,3 bar' });
    zet(r, 'Dieselmotor', 'Het 100% debiet punt', { vereist: '5.000 l/min @ 9,0 bar', gemeten: '5.050 l/min @ 9,2 bar' });
    ja(r.basisinfo, { 'Nul-opname op locatie': ['Nee', ''] });
    ja(r.samenvatting, { 'Schuimvormend middel en schuimbijmenging in nominale staat': ['n.v.t.', ''], 'Het leidingnet en de alarmkleppen zijn in nominale staat': ['Nee', 'Luchtlekkage K2, ijsvorming vriescel 2'], 'Brand- en storingsmeldingen en doormeldingen worden correct gesignaleerd en gemeld': ['Nee', 'Lagedrukmelding K2 komt niet door bij PAC'] });
    r.werkendeStaat = 'Ja'; r.brandSindsVorige = 'Nee';
    r.gebreken = [
      gebrek('N', 'Storingsmelding "luchtdruk laag" droge klep K2 komt niet door bij PAC', 'Pomphuis', 'Doormelding herstellen i.s.m. installateur BMI; tot herstel dagelijkse controle luchtdruk door beheerder', 'Direct', true),
      gebrek('W', 'Luchtlekkage droog leidingnet K2 (0,3 bar/uur)', 'Vriescel 1–3', 'Lekdetectie uitvoeren en lekkage herstellen', '1 maand', false),
      gebrek('W', 'IJsvorming rond leiding bij deurdoorvoer vriescel 2', 'Vriescel 2', 'Doorvoer afdichten / tracing controleren', '1 maand', false)
    ];
    r.actiesEigenaar = 'Direct opdracht geven tot herstel van de doormelding (BMI-installateur). Tot herstel: dagelijkse controle luchtdruk K2 en registratie in het logboek.';
    r.samenvattingTekst = 'Jaarlijks onderhoud uitgevoerd. De doormelding van de lagedruksignalering K2 functioneert niet; de beheerder is hierover direct geïnformeerd.';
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
    zet(r, 'K2', 'Afsluiter in juiste operationele stand', { status: 'afw', opmerking: 'Sectieafsluiter onder K2 GESLOTEN aangetroffen — direct geopend en geborgd' });
    zet(r, 'K2', 'Test stand signalering', { status: 'afw', opmerking: 'Standbewaking defect: gesloten stand werd niet gesignaleerd' });
    zet(r, 'K1', 'Werking getest door: Op nat geslagen', { vereist: '≤ 60 s', gemeten: '38 s' });
    zet(r, 'K2', 'Werking getest door: Op nat geslagen', { vereist: '≤ 60 s', gemeten: '44 s (na openen afsluiter)' });
    zet(r, 'Leidingnet', 'Beschadiging sprinklers', { status: 'afw', opmerking: 'Niveau -2 rijbaan B: 6 sprinklers beschadigd door aanrijding' });
    zet(r, 'Druktank', 'X-jaarlijkse controle op inwendige', { status: 'afw', opmerking: 'Lichte corrosie onderzijde, coating plaatselijk beschadigd' });
    zet(r, 'Leidingnet', '1 x per 3 jaar controle op luchtdichtheid', { vereist: '≤ 0,1 bar/2h', gemeten: 'K1 0,05 · K2 0,07 bar/2h' });
    zet(r, 'Drinkwateraansluiting', 'Meting bij nul opbrengst', { vereist: '≥ 4,0 bar', gemeten: '4,8 bar' });
    r.matrix.forEach(x => { if (x.jaren <= 3) { x.laatst = a.datum; x.volgende = addYears(a.datum, x.jaren); x.uitgevoerd = true; } });
    ja(r.basisinfo); ja(r.samenvatting, { 'Schuimvormend middel en schuimbijmenging in nominale staat': ['n.v.t.', ''], 'Het leidingnet en de alarmkleppen zijn in nominale staat': ['Nee', 'Afsluiter K2 dicht aangetroffen, sprinklers beschadigd'] });
    r.werkendeStaat = 'Ja'; r.brandSindsVorige = 'Nee';
    r.gebreken = [
      gebrek('N', 'Sectieafsluiter K2 gesloten aangetroffen — niveau -3 was onbeschermd', 'Kleppenruimte niveau -3', 'Afsluiter direct geopend en geborgd; eigenaar en verzekeraar geïnformeerd', 'Direct', true, true),
      gebrek('N', 'Standbewaking sectieafsluiter K2 defect', 'Kleppenruimte niveau -3', 'Standschakelaar vervangen', 'Binnen 1 week', true),
      gebrek('N', '6 sprinklers beschadigd door aanrijding', 'Niveau -2, rijbaan B', 'Sprinklers vervangen; beschermkorven/hoogtebalk aanbrengen', '2 weken', true),
      gebrek('W', 'Coating druktank plaatselijk beschadigd', 'Pompruimte', 'Coating herstellen', '12 maanden', false)
    ];
    r.actiesEigenaar = 'Verzekeraar informeren over de periode dat niveau -3 onbeschermd was. Opdracht verstrekken voor herstel standbewaking K2 en vervanging sprinklers. Hoogtebalk bij inrit niveau -2 plaatsen.';
    r.opmerkingen = 'De meerjaarlijkse werkzaamheden (revisie droge kleppen, versnellers, full flow test, luchtdichtheid) zijn uitgevoerd en in de onderhoudsmatrix bijgewerkt.';
    r.samenvattingTekst = 'Tijdens het onderhoud is de sectieafsluiter van K2 gesloten aangetroffen zonder signalering door een defecte standbewaking. De afsluiter is direct geopend en geborgd. De installatie is in werkende staat achtergelaten met afsluiters in de juiste stand; herstel van de standbewaking en de sprinklers kan niet wachten tot het volgende onderhoud.';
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
    zet(r, 'Bijmengtesten', 'gemeten concentratie', { vereist: '3% (3,0–3,9%)', gemeten: '' });
    r.onderaannemers = [{ bedrijf: 'FoamLab Nederland', werkzaamheden: 'Analyse schuimvormend middel (NEN-EN 1568)', datum: '', rapportnummer: 'volgt' }];
    r.referentie = 'WV-3391';
    a.rapportId = r.id; db.rapporten.push(r);
  }
  afspraak(KL[3], 5, '09:00', '12:00', 'Storing / reparatie', M[0], 'Gepland', 'Standbewaking K2 vervangen + 6 sprinklers', 'Materialen besteld, levering dag van tevoren.');
  afspraak(KL[2], 9, '08:30', '13:00', 'Storing / reparatie', M[2], 'Gepland', 'Lekdetectie droog net K2 + herstel doormelding', 'Samen met BMI-installateur.');
  afspraak(KL[1], 5, '10:00', '12:00', '(Twee)wekelijkse test en controle', M[1], 'Gepland', 'Tweewekelijkse test', '');
  afspraak(KL[0], 12, '13:00', '15:00', 'Offerte / opname', M[1], 'Bevestigd', 'Opname uitbreiding hal 4 (nieuwe stellingen)', '');
  afspraak(KL[4], 30, '07:30', '16:00', 'Inwendig leidingonderzoek', M[0], 'Gepland', 'Inwendig leidingonderzoek natte secties (Bijlage 4)', 'Onderzoeksplan versturen naar beheerder.');
  return db;
}

/* Eenvoudige "handtekening" als SVG-afbeelding voor de voorbeelden */
function handtekeningSVG(naam) {
  const pts = []; let x = 10; const seed = [...naam].reduce((a, c) => a + c.charCodeAt(0), 0);
  for (let i = 0; i < 14; i++) { x += 14 + ((seed * (i + 3)) % 9); pts.push(`${x},${40 + Math.sin(i * 1.7 + seed) * 18}`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="80"><path d="M10,50 ${pts.map(p => 'T ' + p).join(' ')}" fill="none" stroke="#1a2a6c" stroke-width="2.2" stroke-linecap="round"/><text x="12" y="76" font-family="Segoe Script, cursive" font-size="12" fill="#1a2a6c">${naam}</text></svg>`;
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}
