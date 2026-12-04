/* Standaardinstellingen, TB 80-checklistsjabloon en voorbeeldgegevens.
   Alles hieronder is in de app zelf aan te passen via Instellingen. */
'use strict';

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const clone = o => JSON.parse(JSON.stringify(o));

function standaardInstellingen() {
  return {
    bedrijf: {
      naam: 'Sprinklertechniek', slogan: 'Onderhoud & inspectie van sprinklerinstallaties',
      adres: 'Industrieweg 12', postcode: '1234 AB', plaats: 'Amersfoort',
      telefoon: '033 - 123 45 67', email: 'planning@sprinklertechniek.nl', website: 'www.sprinklertechniek.nl',
      kvk: '12345678', btw: 'NL001234567B01', iban: 'NL00 BANK 0123 4567 89',
      certificering: 'Gecertificeerd onderhoudsbedrijf VBB-systemen (CCV-certificatieschema Onderhoud VBB-installaties)',
      logo: ''
    },
    kleur: '#8b1a1a',
    rapport: {
      prefix: 'OR',
      titel: 'Onderhoudsrapport sprinklerinstallatie',
      norm: 'TB 80-2025 — Beheer en onderhoud van watervoerende VBB-systemen (CCV)',
      inleiding: 'Dit rapport is opgesteld naar aanleiding van het periodiek onderhoud aan de automatische sprinklerinstallatie. Het onderhoud is uitgevoerd volgens het onderhoudsprogramma op basis van TB 80-2025, NEN-EN 12845 en de aanwijzingen van de fabrikanten van de toegepaste componenten.',
      voettekst: 'De eigenaar/gebruiker blijft verantwoordelijk voor het uitvoeren van de wekelijkse controles en het bijhouden van het logboek. Geconstateerde tekortkomingen dienen binnen de aangegeven termijn te worden hersteld. Op al onze werkzaamheden zijn onze algemene voorwaarden van toepassing.',
      toonLegeItems: false
    },
    monteurs: [
      { naam: 'Jeroen de Vries', telefoon: '06-11223344', kleur: '#8b1a1a' },
      { naam: 'Sanne Bakker', telefoon: '06-22334455', kleur: '#2a5d9f' },
      { naam: 'Mehmet Yilmaz', telefoon: '06-33445566', kleur: '#1f7a3d' }
    ],
    afspraakTypes: [
      { naam: 'Kwartaalonderhoud', kleur: '#a52a2a' },
      { naam: 'Halfjaarlijks onderhoud', kleur: '#c2571a' },
      { naam: 'Jaarlijks onderhoud', kleur: '#6b1d5c' },
      { naam: '3-jaarlijks onderhoud', kleur: '#2a5d9f' },
      { naam: 'Groot onderhoud (10/15/25 jaar)', kleur: '#14596b' },
      { naam: 'Storing / reparatie', kleur: '#d1121b' },
      { naam: 'Pompproef / flowtest', kleur: '#1f7a3d' },
      { naam: 'Inspectie begeleiding', kleur: '#6a5d00' },
      { naam: 'Offerte / opname', kleur: '#555555' }
    ],
    afspraakStatussen: ['Gepland', 'Bevestigd', 'Onderweg', 'Uitgevoerd', 'Geannuleerd'],
    intervallen: [
      { code: 'A', naam: 'Elk bezoek (algemeen)' },
      { code: 'K', naam: 'Per kwartaal' },
      { code: 'H', naam: 'Halfjaarlijks' },
      { code: 'J', naam: 'Jaarlijks' },
      { code: '3J', naam: '3-jaarlijks' },
      { code: '10J', naam: '10-jaarlijks' },
      { code: '15J', naam: '15-jaarlijks' },
      { code: '25J', naam: '25-jaarlijks' }
    ],
    onderhoudsTypen: [
      { naam: 'Kwartaalonderhoud', intervallen: 'A,K' },
      { naam: 'Halfjaarlijks onderhoud', intervallen: 'A,K,H' },
      { naam: 'Jaarlijks onderhoud', intervallen: 'A,K,H,J' },
      { naam: '3-jaarlijks onderhoud', intervallen: 'A,K,H,J,3J' },
      { naam: 'Groot onderhoud (10/15/25 jaar)', intervallen: 'A,K,H,J,3J,10J,15J,25J' },
      { naam: 'Storing / reparatie', intervallen: 'A' }
    ],
    componenten: [
      { code: 'tank', naam: 'Voorraadtank / bassin' },
      { code: 'drukvat', naam: 'Drukvat' },
      { code: 'elektro', naam: 'Elektrische pomp' },
      { code: 'diesel', naam: 'Dieselpomp' },
      { code: 'droog', naam: 'Droge klep(pen)' },
      { code: 'preaction', naam: 'Pre-action / deluge' },
      { code: 'schuim', naam: 'Schuimbijmenging' },
      { code: 'watermist', naam: 'Watermist' },
      { code: 'monitor', naam: 'Blusmonitoren' }
    ],
    systeemTypes: ['Natte sprinklerinstallatie', 'Droge sprinklerinstallatie', 'Nat/droog gecombineerd', 'Pre-action installatie', 'Deluge installatie', 'Watermistinstallatie', 'Sprinkler met schuimbijmenging', 'Blusmonitoren'],
    categorieen: [
      { code: 'E', naam: 'Ernstig', omschrijving: 'Installatie (deels) niet operationeel — direct herstellen, eigenaar en verzekeraar informeren', kleur: '#b3121b', termijn: 'Direct' },
      { code: 'T', naam: 'Tekortkoming', omschrijving: 'Afwijking die de werking kan beïnvloeden — herstellen binnen termijn', kleur: '#c27a00', termijn: '3 maanden' },
      { code: 'A', naam: 'Aanbeveling', omschrijving: 'Verbeterpunt, geen directe afwijking', kleur: '#2a5d9f', termijn: 'n.t.b.' }
    ],
    conclusies: [
      { naam: 'Installatie is in goede staat en functioneert naar behoren', kleur: '#1f7a3d' },
      { naam: 'Installatie functioneert; tekortkomingen herstellen binnen gestelde termijn', kleur: '#c27a00' },
      { naam: 'Installatie functioneert niet (volledig) — direct actie vereist', kleur: '#b3121b' }
    ],
    standaardMetingen: [
      { omschrijving: 'Statische druk voedingsleiding / net', eenheid: 'bar', eis: '' },
      { omschrijving: 'Startdruk elektrische pomp', eenheid: 'bar', eis: '' },
      { omschrijving: 'Startdruk dieselpomp', eenheid: 'bar', eis: '' },
      { omschrijving: 'Pompproef: debiet bij nominaal punt', eenheid: 'l/min', eis: '' },
      { omschrijving: 'Pompproef: druk bij nominaal punt', eenheid: 'bar', eis: '' },
      { omschrijving: 'Waterinhoud voorraadtank', eenheid: 'm³', eis: '' },
      { omschrijving: 'Temperatuur pompruimte', eenheid: '°C', eis: '≥ 4 (diesel ≥ 10)' }
    ]
  };
}

/* Checklist-sjabloon (onderhoudsprogramma). interval = code uit 'intervallen';
   comp = alleen opnemen als het object dit component heeft (leeg = altijd). */
function standaardSjabloon() {
  const S = (id, titel, items) => ({ id, titel, items: items.map(([iid, interval, tekst, comp]) => ({ id: iid, interval, tekst, comp: comp || '' })) });
  return [
    S('alg', 'Algemeen, beheer en documentatie', [
      ['alg1', 'A', 'Logboek aanwezig, actueel en bijgehouden door de beheerder'],
      ['alg2', 'A', 'Wekelijkse en maandelijkse controles door gebruiker uitgevoerd en geregistreerd'],
      ['alg3', 'A', 'Installatiedocumentatie (tekeningen, hydraulische berekening, ontwerpgrondslag) aanwezig en actueel'],
      ['alg4', 'A', 'Gebruik, opslagwijze, opslaghoogte en gevarenklasse ongewijzigd t.o.v. ontwerp'],
      ['alg5', 'A', 'Bouwkundige wijzigingen en obstructies beoordeeld (vrije ruimte onder sprinklers ≥ 0,5 m)'],
      ['alg6', 'A', 'Uitschakelingen en storingen sinds vorig bezoek geregistreerd en afgehandeld'],
      ['alg7', 'A', 'Tekortkomingen uit vorig onderhouds- en inspectierapport hersteld'],
      ['alg8', 'A', 'Reservesprinklers (juiste typen en temperatuurklassen) en sprinklersleutel aanwezig'],
      ['alg9', 'A', 'Bedieningsinstructies, blokschema en identificatieborden bij kleppenstation aanwezig'],
      ['alg10', 'J', 'Instructie beheerder gecontroleerd (bediening, wekelijkse controles, handelen bij storing)'],
      ['alg11', 'J', 'Onderhoudsplan (incl. conditiegebonden onderhoud) vastgesteld en afgestemd met eigenaar']
    ]),
    S('wv', 'Watervoorzieningen', [
      ['wv1', 'K', 'Waterstand voorraadtank / bassin op voorgeschreven niveau', 'tank'],
      ['wv2', 'K', 'Vlotterkranen en vulinrichting voorraadtank functioneren', 'tank'],
      ['wv3', 'K', 'Vorstbeveiliging tank- en pompruimte in orde (≥ 4 °C, dieselpompruimte ≥ 10 °C)'],
      ['wv4', 'K', 'Statische druk voedingsleiding / openbaar net gemeten en geregistreerd'],
      ['wv5', 'K', 'Drukvat: waterniveau en luchtdruk correct, compressor functioneert', 'drukvat'],
      ['wv6', 'J', 'Capaciteit watervoorziening (druk/debiet) gemeten en getoetst aan ontwerp'],
      ['wv7', 'J', 'Zuigkorven, filters en zeven in zuig- en vulleidingen gecontroleerd en gereinigd'],
      ['wv8', '3J', 'Voorraadtank / drukvat inwendig geïnspecteerd op corrosie, aangroei en lekkage', 'tank'],
      ['wv9', '10J', 'Voorraadtank leeggemaakt, gereinigd en inwendige bescherming hersteld', 'tank']
    ]),
    S('ep', 'Elektrisch aangedreven sprinklerpomp(en)', [
      ['ep1', 'K', 'Automatische start bij drukval getest; startdruk geregistreerd', 'elektro'],
      ['ep2', 'K', 'Pomp blijft na automatische start doorlopen (alleen handmatig te stoppen)', 'elektro'],
      ['ep3', 'K', 'Lekwater asafdichting / pakkingbus binnen grenzen', 'elektro'],
      ['ep4', 'K', 'Voeding, hoofdschakelaar en pompschakelkast in orde; aparte voeding gewaarborgd', 'elektro'],
      ['ep5', 'K', 'Signalering "pomp draait", "pompstoring" en "voeding uit" functioneert', 'elektro'],
      ['ep6', 'J', 'Pompcapaciteitstest bij vollast (debiet en druk conform pompkarakteristiek)', 'elektro'],
      ['ep7', 'J', 'Elektrische aansluitingen pompkast visueel en op warmteontwikkeling gecontroleerd', 'elektro']
    ]),
    S('dp', 'Dieselaangedreven sprinklerpomp(en)', [
      ['dp1', 'K', 'Brandstofniveau dagtank voldoende', 'diesel'],
      ['dp2', 'K', 'Smeerolieniveau en koelvloeistof gecontroleerd', 'diesel'],
      ['dp3', 'K', 'Startaccu\'s: spanning / zuurdichtheid en laadstroom acculaders in orde', 'diesel'],
      ['dp4', 'K', 'Automatische start bij drukval; motor proefgedraaid (temperatuur en oliedruk normaal)', 'diesel'],
      ['dp5', 'K', 'Startpogingencyclus (6 pogingen) en alarm "startfout" getest', 'diesel'],
      ['dp6', 'H', 'V-snaren, slangen, uitlaatsysteem en voorverwarming gecontroleerd', 'diesel'],
      ['dp7', 'J', 'Motorolie en filters (olie, brandstof, lucht) vervangen volgens fabrikant', 'diesel'],
      ['dp8', 'J', 'Motor 60 minuten onder belasting proefgedraaid', 'diesel'],
      ['dp9', 'J', 'Brandstoftank: water en bezinksel afgetapt', 'diesel']
    ]),
    S('kl', 'Alarmkleppen en kleppenstations', [
      ['kl1', 'K', 'Afsluiters in juiste stand en geborgd (kettingslot / standbewaking)'],
      ['kl2', 'K', 'Drukken boven en onder alarmklep(pen) gemeten en geregistreerd'],
      ['kl3', 'K', 'Alarmtest via testafsluiter: waterslagbel en drukschakelaar functioneren'],
      ['kl4', 'K', 'Vertragingskamer en aftapvoorziening functioneren'],
      ['kl5', 'H', 'Droge kleppen: luchtdruk, compressor en luchtlekkage gecontroleerd', 'droog'],
      ['kl6', 'H', 'Droge kleppen: versneller / uitlater getest', 'droog'],
      ['kl7', 'J', 'Droge kleppen: trip-test uitgevoerd, tijd tot water op proefpunt geregistreerd', 'droog'],
      ['kl8', 'K', 'Pre-action / deluge: detectie en klepbesturing functioneel getest', 'preaction'],
      ['kl9', 'J', 'Klepzittingen, rubbers en terugslagkleppen beoordeeld en zo nodig vervangen'],
      ['kl10', '3J', 'Alarmkleppen, terugslagkleppen en afsluiters inwendig geïnspecteerd en gereviseerd']
    ]),
    S('ls', 'Leidingwerk en sprinklers', [
      ['ls1', 'K', 'Sprinklers vrij van verf, vuil, beschadiging, corrosie en afscherming'],
      ['ls2', 'K', 'Juiste sprinklertypen en temperatuurklassen t.p.v. warmtebronnen'],
      ['ls3', 'K', 'Leidingen en ophangingen in orde (geen corrosie, lekkage of belasting door derden)'],
      ['ls4', 'J', 'Beschermkorven, plafond- en wandsprinklers volledig en correct gepositioneerd'],
      ['ls5', 'J', 'Droog systeem: afschot leidingen gecontroleerd en aftappunten afgetapt', 'droog'],
      ['ls6', 'J', 'Vorstgevoelige delen (antivries / tracing) gecontroleerd'],
      ['ls7', '15J', 'Inwendig leidingonderzoek (monstername / camera) uitgevoerd en gerapporteerd'],
      ['ls8', '25J', 'Sprinklermonsters genomen en extern beproefd; vervanging op basis van uitslag bepaald']
    ]),
    S('af', 'Afsluiters, bewaking en debietschakelaars', [
      ['af1', 'K', 'Standschakelaars hoofd- en sectieafsluiters signaleren bij afwijkende stand'],
      ['af2', 'K', 'Debietschakelaars (flowswitches) per sectie getest via testpunt'],
      ['af3', 'J', 'Alle afsluiters volledig bediend (open–dicht–open) en weer geborgd'],
      ['af4', 'J', 'Brandweeraansluiting toegankelijk, gemarkeerd en in orde']
    ]),
    S('dm', 'Doormelding en signalering', [
      ['dm1', 'K', 'Brandalarm doorgemeld naar meldkamer / PAC (testmelding bevestigd)'],
      ['dm2', 'K', 'Storings- en bewakingssignalen doorgemeld naar beheerder / PAC'],
      ['dm3', 'K', 'Koppeling met brandmeldinstallatie / ontruimingsalarm functioneert'],
      ['dm4', 'J', 'Noodvoeding / accu\'s signaleringspaneel getest']
    ]),
    S('bs', 'Bijzondere systemen (schuim, watermist, blusmonitoren)', [
      ['bs1', 'K', 'Schuimvormend middel: niveau, houdbaarheid en lekkage gecontroleerd', 'schuim'],
      ['bs2', 'J', 'Schuimvormend middel: monster genomen voor laboratoriumanalyse', 'schuim'],
      ['bs3', 'J', 'Bijmengsysteem: bijmengpercentage gemeten en binnen tolerantie', 'schuim'],
      ['bs4', 'K', 'Watermist: hogedrukpomp(en), filters en gascilinders / accumulatoren gecontroleerd', 'watermist'],
      ['bs5', 'J', 'Watermist: nozzles visueel gecontroleerd, nozzlefilters gereinigd', 'watermist'],
      ['bs6', 'J', 'Blusmonitoren: draaibaarheid, vergrendeling en straalbeeld gecontroleerd', 'monitor']
    ]),
    S('cg', 'Conditiegebonden onderhoud', [
      ['cg1', 'J', 'Conditie kritieke componenten beoordeeld (pompen, kleppen, leidingwerk)'],
      ['cg2', 'J', 'Trends geanalyseerd (startdrukken, debieten, lekverliezen, storingshistorie)'],
      ['cg3', 'J', 'Aangepaste onderhoudsintervallen onderbouwd en vastgelegd in het onderhoudsplan']
    ])
  ];
}

/* Bouwt een checklist voor een rapport op basis van onderhoudstype en componenten van het object */
function bouwChecklist(db, typeNaam, comp) {
  const t = db.instellingen.onderhoudsTypen.find(x => x.naam === typeNaam);
  const codes = (t ? t.intervallen : 'A,K,H,J').split(',').map(s => s.trim()).filter(Boolean);
  comp = comp || {};
  return db.sjabloon.map(sec => ({
    id: uid(), bron: sec.id, titel: sec.titel,
    items: sec.items.filter(it => codes.includes(it.interval) && (!it.comp || comp[it.comp]))
      .map(it => ({ id: uid(), bron: it.id, tekst: it.tekst, interval: it.interval, status: '', opmerking: '' }))
  })).filter(s => s.items.length);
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
  const inst = obj ? clone(obj.installatie) : { comp: {} };
  datum = datum || iso(new Date());
  return {
    id: uid(), nummer: volgendRapportNummer(db, datum), klantId, objectId, afspraakId: afspraakId || '',
    datum, monteur: monteur || '', onderhoudsType: type, status: 'Concept', uren: '', referentie: '',
    volgendOnderhoud: '', aanwezig: '',
    installatie: inst,
    checklist: bouwChecklist(db, type, inst.comp),
    kleppen: (obj ? obj.kleppen : []).map(k => ({ nr: k.nr, type: k.type, locatie: k.locatie, sprinklers: k.sprinklers || '', drukBoven: '', drukOnder: '', alarm: '', doormelding: '', opmerking: '' })),
    metingen: db.instellingen.standaardMetingen.map(m => ({ ...m, waarde: '' })),
    tekortkomingen: [], materialen: [],
    conclusie: '', samenvatting: '', opmerkingen: '',
    handtekeningMonteur: '', naamKlant: '', handtekeningKlant: '',
    aangemaakt: new Date().toISOString()
  };
}

/* ---------- 5 uitgebreide voorbeelden ---------- */
function voorbeeldData() {
  const db = { versie: 1, instellingen: standaardInstellingen(), sjabloon: standaardSjabloon(), klanten: [], afspraken: [], rapporten: [] };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const D = n => iso(addDays(today, n));
  const M = db.instellingen.monteurs.map(m => m.naam);

  const klanten = [
    {
      naam: 'LogiTrans Benelux B.V.', contact: 'Peter van Dijk (facility manager)', telefoon: '0416 - 55 66 77', email: 'facility@logitrans-voorbeeld.nl',
      adres: 'Havenweg 40', postcode: '5145 NJ', plaats: 'Waalwijk', klantnummer: 'K-1001', contract: 'Onderhoudscontract 4x per jaar', notities: 'Melden bij de portier, PBM verplicht (veiligheidsschoenen + hesje). Pompkelder via hal 3.',
      object: {
        naam: 'Distributiecentrum DC-2', adres: 'Havenweg 40', plaats: 'Waalwijk',
        installatie: { systeem: 'Natte sprinklerinstallatie', ontwerpnorm: 'NEN-EN 12845 + NEN 1073', gevarenklasse: 'HHS4 (stellingopslag, ST4)', bouwjaar: 2011, aantalSprinklers: 6400, watervoorziening: 'Dubbele voorraadtank 2 × 650 m³', pompen: '1 × elektrisch 7.500 l/min, 1 × diesel 7.500 l/min', doormelding: 'Particuliere alarmcentrale (PAC)', certificaat: 'VBB-2011-04412', inspectie: 'Kiwa FSS', laatsteInspectie: D(-120), beheerder: 'P. van Dijk', comp: { tank: true, elektro: true, diesel: true } },
        kleppen: [
          { nr: 'K1', type: 'Natte alarmklep DN150', locatie: 'Kleppenhuis — Hal 1', sprinklers: 1650 },
          { nr: 'K2', type: 'Natte alarmklep DN150', locatie: 'Kleppenhuis — Hal 2', sprinklers: 1700 },
          { nr: 'K3', type: 'Natte alarmklep DN150', locatie: 'Kleppenhuis — Hal 3', sprinklers: 1600 },
          { nr: 'K4', type: 'Natte alarmklep DN150', locatie: 'Kleppenhuis — Kantoor/expeditie', sprinklers: 1450 }
        ]
      }
    },
    {
      naam: 'Hotel De Wolken B.V.', contact: 'Linda Smit (technisch manager)', telefoon: '030 - 234 56 78', email: 'techniek@hoteldewolken-voorbeeld.nl',
      adres: 'Stationsplein 8', postcode: '3511 ED', plaats: 'Utrecht', klantnummer: 'K-1002', contract: 'Onderhoudscontract 4x per jaar', notities: 'Werkzaamheden in gastenverdiepingen alleen tussen 10:00 en 15:00. Melden bij receptie.',
      object: {
        naam: 'Hotel — 12 bouwlagen + parkeerkelder', adres: 'Stationsplein 8', plaats: 'Utrecht',
        installatie: { systeem: 'Nat/droog gecombineerd', ontwerpnorm: 'NEN-EN 12845 + NEN 1073', gevarenklasse: 'OH1 (hotel), OH2 (parkeerkelder)', bouwjaar: 2016, aantalSprinklers: 2100, watervoorziening: 'Drinkwaternet met breaktank 30 m³ + drukverhoging', pompen: '2 × elektrisch (duty/standby)', doormelding: 'Meldkamer via BMI', certificaat: 'VBB-2016-01877', inspectie: 'Kiwa FSS', laatsteInspectie: D(-200), beheerder: 'L. Smit', comp: { tank: true, elektro: true, droog: true } },
        kleppen: [
          { nr: 'K1', type: 'Natte alarmklep DN100', locatie: 'Technische ruimte -1', sprinklers: 1850 },
          { nr: 'K2', type: 'Droge alarmklep DN100', locatie: 'Parkeerkelder -1', sprinklers: 250 }
        ]
      }
    },
    {
      naam: 'Koelhuis Noord B.V.', contact: 'Ahmed el Amrani (bedrijfsleider)', telefoon: '050 - 345 67 89', email: 'info@koelhuisnoord-voorbeeld.nl',
      adres: 'Vrieslaan 3', postcode: '9723 AB', plaats: 'Groningen', klantnummer: 'K-1003', contract: 'Onderhoudscontract 2x per jaar', notities: 'Vriescellen -25 °C: max. 30 min aaneengesloten werken. Thermokleding aanwezig bij receptie.',
      object: {
        naam: 'Koel- en vrieshuis', adres: 'Vrieslaan 3', plaats: 'Groningen',
        installatie: { systeem: 'Nat/droog gecombineerd', ontwerpnorm: 'NEN-EN 12845 + NEN 1073 / CEA 4001', gevarenklasse: 'HHS3 (koel- en vriesopslag)', bouwjaar: 2008, aantalSprinklers: 3200, watervoorziening: 'Voorraadtank 450 m³', pompen: '1 × diesel 5.000 l/min', doormelding: 'PAC + sms beheerder', certificaat: 'VBB-2008-00931', inspectie: 'Kiwa FSS', laatsteInspectie: D(-300), beheerder: 'A. el Amrani', comp: { tank: true, diesel: true, droog: true, preaction: true } },
        kleppen: [
          { nr: 'K1', type: 'Natte alarmklep DN150', locatie: 'Pomphuis — expeditie/kantoor', sprinklers: 900 },
          { nr: 'K2', type: 'Droge alarmklep DN150', locatie: 'Pomphuis — vriescel 1-3', sprinklers: 1400 },
          { nr: 'K3', type: 'Pre-action klep DN100', locatie: 'Pomphuis — vriescel 4', sprinklers: 900 }
        ]
      }
    },
    {
      naam: 'Vastgoed Centrum Parkeren B.V.', contact: 'Ruud Hendriks (beheerder)', telefoon: '010 - 456 78 90', email: 'beheer@centrumparkeren-voorbeeld.nl',
      adres: 'Kruisplein 21', postcode: '3012 CC', plaats: 'Rotterdam', klantnummer: 'K-1004', contract: 'Onderhoudscontract 2x per jaar + 3-jaarlijks', notities: 'Sleutel kleppenruimte bij parkeerwachter. Werkzaamheden niveau -3 alleen buiten spits (na 10:00).',
      object: {
        naam: 'Parkeergarage Kruisplein (5 niveaus)', adres: 'Kruisplein 21', plaats: 'Rotterdam',
        installatie: { systeem: 'Droge sprinklerinstallatie', ontwerpnorm: 'NEN-EN 12845 + NEN 1073', gevarenklasse: 'OH2', bouwjaar: 2004, aantalSprinklers: 2800, watervoorziening: 'Drinkwaternet + drukvat 25 m³', pompen: '1 × elektrisch 3.000 l/min', doormelding: 'Meldkamer brandweer via PAC', certificaat: 'VBB-2004-00377', inspectie: 'Kiwa FSS', laatsteInspectie: D(-60), beheerder: 'R. Hendriks', comp: { drukvat: true, elektro: true, droog: true } },
        kleppen: [
          { nr: 'K1', type: 'Droge alarmklep DN150', locatie: 'Kleppenruimte niveau 0', sprinklers: 1400 },
          { nr: 'K2', type: 'Droge alarmklep DN150', locatie: 'Kleppenruimte niveau -3', sprinklers: 1400 }
        ]
      }
    },
    {
      naam: 'Kunststofverwerking Twente B.V.', contact: 'Marieke Oude Egbrink (KAM-coördinator)', telefoon: '074 - 567 89 01', email: 'kam@kunststoftwente-voorbeeld.nl',
      adres: 'Fabrieksstraat 77', postcode: '7553 SL', plaats: 'Hengelo', klantnummer: 'K-1005', contract: 'Onderhoudscontract 4x per jaar', notities: 'Werkvergunning aanvragen bij KAM. Productie draait 24/7 — uitschakelen alleen na overleg.',
      object: {
        naam: 'Productiehal + opslag granulaat', adres: 'Fabrieksstraat 77', plaats: 'Hengelo',
        installatie: { systeem: 'Sprinkler met schuimbijmenging', ontwerpnorm: 'NEN-EN 12845 + NEN-EN 13565-2', gevarenklasse: 'HHP3 / HHS3', bouwjaar: 2019, aantalSprinklers: 4100, watervoorziening: 'Voorraadtank 800 m³', pompen: '1 × elektrisch, 1 × diesel (6.000 l/min)', doormelding: 'PAC + bedrijfsbrandweer', certificaat: 'VBB-2019-02254', inspectie: 'Kiwa FSS', laatsteInspectie: D(-150), beheerder: 'M. Oude Egbrink', comp: { tank: true, elektro: true, diesel: true, schuim: true, monitor: true } },
        kleppen: [
          { nr: 'K1', type: 'Natte alarmklep DN200 + schuimbijmenger', locatie: 'Sprinklerhuis', sprinklers: 2300 },
          { nr: 'K2', type: 'Natte alarmklep DN150', locatie: 'Sprinklerhuis', sprinklers: 1800 }
        ]
      }
    }
  ];

  klanten.forEach(k => {
    const o = k.object; delete k.object;
    k.id = uid(); o.id = uid(); o.kleppen.forEach(x => x.id = uid());
    k.objecten = [o]; db.klanten.push(k);
  });
  const K = db.klanten;

  const afspraak = (k, dag, start, eind, type, monteur, status, omschrijving, notities) => {
    const a = { id: uid(), klantId: k.id, objectId: k.objecten[0].id, datum: D(dag), start, eind, type, monteur, status, omschrijving, notities: notities || '', rapportId: '' };
    db.afspraken.push(a); return a;
  };

  const zetStatus = (r, afwijkingen, nvt) => {
    r.checklist.forEach(s => s.items.forEach(it => {
      if (afwijkingen[it.bron]) { it.status = 'afw'; it.opmerking = afwijkingen[it.bron]; }
      else if (nvt && nvt[it.bron]) { it.status = 'nvt'; it.opmerking = nvt[it.bron]; }
      else it.status = 'ok';
    }));
  };
  const meet = (r, waarden) => r.metingen.forEach((m, i) => { if (waarden[i] !== undefined) m.waarde = waarden[i]; });
  const klep = (r, rijen) => r.kleppen.forEach((k, i) => Object.assign(k, rijen[i] || {}));
  const sig = naam => handtekeningSVG(naam);

  // 1 — LogiTrans: jaarlijks onderhoud, definitief, met tekortkomingen
  {
    const a = afspraak(K[0], -16, '07:30', '16:00', 'Jaarlijks onderhoud', M[0], 'Uitgevoerd', 'Jaarlijks onderhoud incl. pompproeven elektro- en dieselpomp', 'Pompproef met kalibreerde flowmeter, afstemmen met PAC voor testmeldingen.');
    const r = maakRapport(db, { klantId: K[0].id, objectId: K[0].objecten[0].id, afspraakId: a.id, type: 'Jaarlijks onderhoud', datum: a.datum, monteur: M[0] });
    zetStatus(r, {
      alg5: 'Hal 3, gang 14-16: palletopslag tot 0,3 m onder sprinklers. Gebruiker gewezen op vrije ruimte.',
      dp3: 'Accu 2 zuurdichtheid te laag (1,19). Accu\'s aanbevolen te vervangen (bouwjaar 2019).',
      ls1: 'Hal 2 bij laaddock 7: 3 sprinklers met verfnevel (heftruckreparatie). Vervangen.'
    });
    meet(r, ['7,4', '6,2', '5,8', '7.620', '8,9', '650 / 650', '12']);
    r.metingen[0].eis = '—'; r.metingen[3].eis = '≥ 7.500'; r.metingen[4].eis = '≥ 8,5';
    klep(r, [
      { drukBoven: '7,4', drukOnder: '7,4', alarm: 'OK', doormelding: 'OK' }, { drukBoven: '7,3', drukOnder: '7,4', alarm: 'OK', doormelding: 'OK' },
      { drukBoven: '7,4', drukOnder: '7,4', alarm: 'OK', doormelding: 'OK' }, { drukBoven: '7,2', drukOnder: '7,4', alarm: 'OK', doormelding: 'OK', opmerking: 'Waterslagbel trage aanloop (12 s)' }
    ]);
    r.tekortkomingen = [
      { id: uid(), omschrijving: 'Opslag binnen 0,5 m onder sprinklers (hal 3, gang 14–16)', locatie: 'Hal 3', categorie: 'T', actie: 'Opslaghoogte verlagen; gebruiker geïnstrueerd', termijn: 'Direct (gebruiker)', hersteld: false },
      { id: uid(), omschrijving: 'Startaccu 2 dieselpomp onvoldoende capaciteit', locatie: 'Pompkelder', categorie: 'T', actie: 'Accuset vervangen — offerte volgt', termijn: '1 maand', hersteld: false },
      { id: uid(), omschrijving: '3 sprinklers met verfnevel', locatie: 'Hal 2, laaddock 7', categorie: 'T', actie: 'Vervangen tijdens bezoek', termijn: '—', hersteld: true }
    ];
    r.materialen = [
      { omschrijving: 'Sprinkler K80 68 °C upright (vervangen)', aantal: '3' },
      { omschrijving: 'Motorolie 15W-40 (liter)', aantal: '18' },
      { omschrijving: 'Filterset dieselmotor (olie, brandstof, lucht)', aantal: '1' }
    ];
    r.conclusie = db.instellingen.conclusies[1].naam;
    r.samenvatting = 'Het jaarlijks onderhoud is volledig uitgevoerd. Beide pompen leveren het ontwerpdebiet. Er zijn twee openstaande tekortkomingen (opslaghoogte hal 3 en accu dieselpomp). De verfnevel-sprinklers zijn direct vervangen.';
    r.uren = '8,5'; r.status = 'Definitief'; r.aanwezig = 'P. van Dijk'; r.naamKlant = 'P. van Dijk'; r.referentie = 'PO-2026-0815';
    r.volgendOnderhoud = D(75); r.handtekeningMonteur = sig(M[0]); r.handtekeningKlant = sig('P. van Dijk');
    a.rapportId = r.id; db.rapporten.push(r);
  }

  // 2 — Hotel: kwartaalonderhoud, definitief, voldoet
  {
    const a = afspraak(K[1], -9, '10:00', '14:00', 'Kwartaalonderhoud', M[1], 'Uitgevoerd', 'Kwartaalonderhoud natte + droge klep', 'Testmelding vooraf aankondigen bij meldkamer.');
    const r = maakRapport(db, { klantId: K[1].id, objectId: K[1].objecten[0].id, afspraakId: a.id, type: 'Kwartaalonderhoud', datum: a.datum, monteur: M[1] });
    zetStatus(r, {});
    meet(r, ['5,1', '4,3', '', '', '', '30', '15']);
    r.metingen[2].waarde = 'n.v.t.';
    klep(r, [{ drukBoven: '8,9', drukOnder: '5,1', alarm: 'OK', doormelding: 'OK' }, { drukBoven: '2,1 (lucht)', drukOnder: '5,1', alarm: 'OK', doormelding: 'OK', opmerking: 'Luchtdruk stabiel' }]);
    r.tekortkomingen = [{ id: uid(), omschrijving: 'Reservekast: aanvulling aanbevolen met 2 stuks hangend 68 °C quick response (kamers)', locatie: 'Technische ruimte -1', categorie: 'A', actie: 'Leveren bij volgend bezoek', termijn: 'Volgend bezoek', hersteld: false }];
    r.conclusie = db.instellingen.conclusies[0].naam;
    r.samenvatting = 'Kwartaalonderhoud zonder afwijkingen uitgevoerd. Alle alarmen en doormeldingen functioneren. Eén aanbeveling ten aanzien van reservesprinklers.';
    r.uren = '4'; r.status = 'Definitief'; r.aanwezig = 'L. Smit'; r.naamKlant = 'L. Smit';
    r.volgendOnderhoud = D(82); r.handtekeningMonteur = sig(M[1]); r.handtekeningKlant = sig('L. Smit');
    a.rapportId = r.id; db.rapporten.push(r);
  }

  // 3 — Koelhuis: halfjaarlijks, concept, afwijkingen
  {
    const a = afspraak(K[2], -2, '08:00', '15:30', 'Halfjaarlijks onderhoud', M[2], 'Uitgevoerd', 'Halfjaarlijks onderhoud incl. droge kleppen en pre-action', 'Thermokleding meenemen.');
    const r = maakRapport(db, { klantId: K[2].id, objectId: K[2].objecten[0].id, afspraakId: a.id, type: 'Halfjaarlijks onderhoud', datum: a.datum, monteur: M[2] });
    zetStatus(r, {
      kl5: 'K2: luchtlekkage — druk zakt 0,3 bar per uur, compressor slaat te vaak aan.',
      ls3: 'Vriescel 2: ijsvorming rond leiding bij deurdoorvoer.',
      dm2: 'Storingsmelding "luchtdruk laag" K2 komt niet door bij PAC.'
    }, { alg8: 'Reservekast aanwezig maar sleutel ontbreekt — wordt nagestuurd' });
    meet(r, ['', '', '6,1', '', '', '450', '11']);
    r.metingen[0].waarde = 'n.v.t.'; r.metingen[1].waarde = 'n.v.t.';
    klep(r, [{ drukBoven: '8,1', drukOnder: '8,1', alarm: 'OK', doormelding: 'OK' }, { drukBoven: '1,7 (lucht)', drukOnder: '8,1', alarm: 'OK', doormelding: 'Storing komt niet door', opmerking: 'Luchtlekkage' }, { drukBoven: '0,5 (bewaking)', drukOnder: '8,1', alarm: 'OK', doormelding: 'OK' }]);
    r.tekortkomingen = [
      { id: uid(), omschrijving: 'Luchtlekkage droog leidingnet K2 (0,3 bar/uur)', locatie: 'Vriescel 1–3', categorie: 'T', actie: 'Lekdetectie uitvoeren en lekkage herstellen', termijn: '1 maand', hersteld: false },
      { id: uid(), omschrijving: 'IJsvorming rond leiding bij deurdoorvoer vriescel 2', locatie: 'Vriescel 2', categorie: 'T', actie: 'Doorvoer afdichten / tracing controleren', termijn: '1 maand', hersteld: false },
      { id: uid(), omschrijving: 'Storingsmelding luchtdruk K2 komt niet door bij PAC', locatie: 'Pomphuis', categorie: 'E', actie: 'Doormelding herstellen i.s.m. installateur BMI', termijn: 'Direct', hersteld: false }
    ];
    r.conclusie = db.instellingen.conclusies[1].naam;
    r.samenvatting = 'Onderhoud uitgevoerd. Er zijn tekortkomingen aan het droge systeem K2 (luchtlekkage en storingsdoormelding). Beheerder is direct geïnformeerd over de niet-werkende storingsdoormelding.';
    r.uren = '7,5'; r.aanwezig = 'A. el Amrani';
    r.volgendOnderhoud = D(180); r.handtekeningMonteur = sig(M[2]);
    a.rapportId = r.id; db.rapporten.push(r);
  }

  // 4 — Parkeergarage: 3-jaarlijks, definitief, voldoet niet (ernstig)
  {
    const a = afspraak(K[3], -30, '07:00', '17:00', '3-jaarlijks onderhoud', M[0], 'Uitgevoerd', '3-jaarlijks onderhoud: inwendige inspectie kleppen + drukvat', 'Met 2 monteurs; drukvat aftappen vooraf afstemmen.');
    const r = maakRapport(db, { klantId: K[3].id, objectId: K[3].objecten[0].id, afspraakId: a.id, type: '3-jaarlijks onderhoud', datum: a.datum, monteur: M[0] });
    zetStatus(r, {
      kl1: 'Sectieafsluiter niveau -3 aangetroffen in GESLOTEN stand, niet geborgd.',
      af1: 'Standschakelaar sectieafsluiter niveau -3 defect — gesloten stand werd niet gesignaleerd.',
      ls1: 'Niveau -2: 6 sprinklers beschadigd door aanrijding (hoogtebalk ontbreekt).',
      wv8: 'Drukvat inwendig: lichte corrosie onderzijde, coating plaatselijk beschadigd.'
    });
    meet(r, ['4,8', '4,0', 'n.v.t.', '3.050', '6,6', '25', '9']);
    klep(r, [{ drukBoven: '2,3 (lucht)', drukOnder: '4,8', alarm: 'OK', doormelding: 'OK' }, { drukBoven: '0 (afsluiter dicht)', drukOnder: '4,8', alarm: 'Niet OK', doormelding: 'Niet OK', opmerking: 'Afsluiter dicht aangetroffen' }]);
    r.tekortkomingen = [
      { id: uid(), omschrijving: 'Sectieafsluiter niveau -3 gesloten aangetroffen — niveau -3 onbeschermd', locatie: 'Kleppenruimte niveau -3', categorie: 'E', actie: 'Afsluiter direct geopend en geborgd; eigenaar en verzekeraar geïnformeerd', termijn: 'Direct', hersteld: true },
      { id: uid(), omschrijving: 'Standschakelaar sectieafsluiter niveau -3 defect', locatie: 'Kleppenruimte niveau -3', categorie: 'E', actie: 'Standschakelaar vervangen', termijn: 'Binnen 1 week', hersteld: false },
      { id: uid(), omschrijving: '6 sprinklers beschadigd door aanrijding', locatie: 'Niveau -2, rijbaan B', categorie: 'T', actie: 'Vervangen + aanbeveling beschermkorven/hoogtebalk', termijn: '2 weken', hersteld: false },
      { id: uid(), omschrijving: 'Coating drukvat plaatselijk beschadigd', locatie: 'Pompruimte', categorie: 'A', actie: 'Coating herstellen bij volgend groot onderhoud', termijn: '12 maanden', hersteld: false }
    ];
    r.materialen = [{ omschrijving: 'Revisieset droge alarmklep DN150', aantal: '2' }, { omschrijving: 'Kettingslot + label afsluiter', aantal: '1' }];
    r.conclusie = db.instellingen.conclusies[2].naam;
    r.samenvatting = 'Tijdens het 3-jaarlijks onderhoud werd de sectieafsluiter van niveau -3 gesloten aangetroffen, zonder signalering door een defecte standschakelaar. De afsluiter is direct geopend en geborgd; de eigenaar en verzekeraar zijn op de hoogte gesteld. Herstel van de standschakelaar en de beschadigde sprinklers is noodzakelijk.';
    r.uren = '18'; r.status = 'Definitief'; r.aanwezig = 'R. Hendriks'; r.naamKlant = 'R. Hendriks'; r.referentie = 'Melding 26-0412';
    r.volgendOnderhoud = D(5); r.handtekeningMonteur = sig(M[0]); r.handtekeningKlant = sig('R. Hendriks');
    a.rapportId = r.id; db.rapporten.push(r);
  }

  // 5 — Kunststof: jaarlijks, concept (vandaag in uitvoering)
  {
    const a = afspraak(K[4], 0, '08:00', '16:30', 'Jaarlijks onderhoud', M[1], 'Bevestigd', 'Jaarlijks onderhoud incl. schuimmonster en bijmengtest', 'Werkvergunning nr. WV-3391 ligt klaar bij KAM.');
    const r = maakRapport(db, { klantId: K[4].id, objectId: K[4].objecten[0].id, afspraakId: a.id, type: 'Jaarlijks onderhoud', datum: a.datum, monteur: M[1] });
    let n = 0;
    r.checklist.forEach(s => s.items.forEach(it => { if (n++ < 22) it.status = 'ok'; }));
    meet(r, ['6,9', '6,0', '5,6', '', '', '800', '14']);
    klep(r, [{ drukBoven: '6,9', drukOnder: '6,9', alarm: 'OK', doormelding: 'OK' }, {}]);
    r.samenvatting = '';
    r.aanwezig = 'M. Oude Egbrink'; r.referentie = 'WV-3391';
    a.rapportId = r.id; db.rapporten.push(r);
  }

  // Extra geplande afspraken (toekomst)
  afspraak(K[3], 5, '09:00', '12:00', 'Storing / reparatie', M[0], 'Gepland', 'Standschakelaar sectieafsluiter -3 vervangen + 6 sprinklers', 'Materialen besteld, levering dag van tevoren.');
  afspraak(K[2], 9, '08:30', '13:00', 'Storing / reparatie', M[2], 'Gepland', 'Lekdetectie droog net K2 + herstel doormelding', 'Samen met BMI-installateur.');
  afspraak(K[0], 12, '13:00', '15:00', 'Offerte / opname', M[1], 'Bevestigd', 'Opname uitbreiding hal 4 (nieuwe stellingen)', '');
  afspraak(K[1], 82, '10:00', '14:00', 'Kwartaalonderhoud', M[1], 'Gepland', 'Kwartaalonderhoud', '');
  afspraak(K[0], 75, '07:30', '12:00', 'Kwartaalonderhoud', M[0], 'Gepland', 'Kwartaalonderhoud', '');
  return db;
}

/* Eenvoudige "handtekening" als SVG-afbeelding voor de voorbeelden */
function handtekeningSVG(naam) {
  const pts = []; let x = 10; const seed = [...naam].reduce((a, c) => a + c.charCodeAt(0), 0);
  for (let i = 0; i < 14; i++) { x += 14 + ((seed * (i + 3)) % 9); pts.push(`${x},${40 + Math.sin(i * 1.7 + seed) * 18}`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="80"><path d="M10,50 ${pts.map(p => 'T ' + p).join(' ')}" fill="none" stroke="#1a2a6c" stroke-width="2.2" stroke-linecap="round"/><text x="12" y="76" font-family="Segoe Script, cursive" font-size="12" fill="#1a2a6c">${naam}</text></svg>`;
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}
