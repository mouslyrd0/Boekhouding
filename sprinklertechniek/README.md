# Sprinklertechniek — planning & onderhoudsrapporten

Lokale webapplicatie (draait op `http://localhost:8080`) voor:

- **Planning** van afspraken bij klanten (maandkalender + lijst, per monteur te filteren, kleur per soort afspraak)
- **Klanten & objecten** met installatiegegevens en een **componentenlijst per stuk**: elk component uit
  TB 80 Bijlage 3 (alarmkleppen nat/droog/pre-action/deluge, pompsets, reservoirs, afsluiters, schuim, watermist,
  blusmonitoren …) kies je met een **aantal**, en elk exemplaar krijgt een eigen **referentie en locatie**
  (bv. *Natte alarmklep 1, Hal 1*), type en aantal sprinklers
- **Rapport van Onderhoud** volgens **TB 80-2025 Bijlage 3 (normatief)**, in de verplichte volgorde:
  - *Deel A — Algemeen*: 1 locatie, 2 algemeen (productcertificatie, uitgevoerd onderhoud, onderaannemers),
    3 uitgangspunten/basisinformatie, 4 uitsluitingen, 5 aandachtspunten (brand sinds vorig onderhoud),
    6 samenvatting (ja/nee/nvt), 7 gebreken die kunnen wachten, 8 gebreken die niet kunnen wachten,
    9 acties eigenaar, 10 opmerkingen, 11 verklaring + ondertekening
  - *Deel B — Onderhoudsmatrix*: meerjaarlijkse taken uit hoofdstuk 8 met "laatst onderhouden" en "uiterlijk volgende"
  - *Deel C — Registratiebladen*: alle 59 registratiebladen (563 punten) letterlijk uit Bijlage 3, alleen voor de
    componenten die het object heeft; **per component-exemplaar een eigen blad** (bv. *Natte alarmklep — Natte alarmklep 1, Hal 1*)
    en eigen regels in de onderhoudsmatrix; metingen met vereiste én gemeten waarde. Componenten kun je ook in het
    rapport zelf toevoegen, verwijderen of hernoemen: de bladen en matrix werken direct mee, ingevulde gegevens blijven staan
  - (twee)wekelijkse test en controle (hoofdstuk 6/8), jaarlijks en meerjaarlijks onderhoud
- **Vooraf bepalen wat je doet**: bij een nieuw rapport kies je het onderhoudstype (bv. *Jaarlijks onderhoud
  sprinklerinstallatie (excl. pompsets)*, *Jaarlijks onderhoud dieselpompset*, *elektropompset*, *onderwaterpomp*,
  *bronpomp*) en vink je de componenten van het object aan die je onderhoudt. Alleen die componenten krijgen een
  registratieblad en matrixregels (*deelonderhoud*; de vervaldatum van het object schuift dan niet door).
  Per onderhoudstype stel je in Instellingen › Keuzelijsten in welke registratiebladen erbij horen.
- **Vaste normteksten**: de controleteksten (Deel C) en de componenten/taken van de onderhoudsmatrix (hoofdstuk 12)
  zijn in het rapport niet aanpasbaar; componenten beheer je bij de klant/het object.
- **Maateenheid achter elke meting** (bar, °C, A, V, m, m³, l/min, MΩ, h, s, % …), ook in de PDF
- **Papieren logboek per object** volgens TB 80-2025 **Bijlage 1 (model logboek)** (Klanten › object › *Logboek*).
  In de app vul je alleen het voorblad (foto) en de object- en contactgegevens in; de rest wordt **leeg afgedrukt**
  en op locatie met de hand ingevuld:
  - voorblad met foto van de sprinklerruimte (eigen foto per object, standaardfoto via Instellingen › Bedrijf &
    huisstijl, of het bestand `web/img/sprinklerruimte.jpg`)
  - inhoud, 1.1 doel van het logboek, 1.2 object- en contactgegevens (eigenaar, gebruiker, beheerder + backup,
    installatie- en onderhoudsbedrijf), 1.3 afmelden en sturingen overbruggen (storingsnummer,
    posten, OMS-nummers, internet, te overbruggen sturingen, aantal uitschakelen: digitaal invullen mag, wat leeg
    blijft wordt als lege regel afgedrukt voor de pen)
  - 2.1 logboekformulieren (liggend, met Tnb, Rnb, RTnb, totalen en 144-uurstoets), 2.2 (twee)wekelijkse test,
    2.3 inspecties; het aantal bladen per formulier is instelbaar
  - lettertype Barlow / Barlow Condensed (SIL Open Font License, meegeleverd in `web/fonts`).
    Voorbeeld: `Voorbeeld-logboek.pdf`
- **Vooraf bepalen wat je doet**: bij een nieuw rapport kies je het onderhoudstype (bv. *Jaarlijks onderhoud
  sprinklerinstallatie (excl. pompsets)*, *Jaarlijks onderhoud dieselpompset*, *elektropompset*, *onderwaterpomp*,
  *bronpomp*) en vink je de componenten van het object aan die je onderhoudt. Alleen die componenten krijgen een
  registratieblad en matrixregels (*deelonderhoud*; de vervaldatum van het object schuift dan niet door).
  Per onderhoudstype stel je in Instellingen › Keuzelijsten in welke registratiebladen erbij horen.
- **Vaste normteksten**: de controleteksten (Deel C) en de componenten/taken van de onderhoudsmatrix (hoofdstuk 12)
  zijn in het rapport niet aanpasbaar; componenten beheer je bij de klant/het object.
- **Maateenheid achter elke meting** (bar, °C, A, V, m, m³, l/min, MΩ, h, s, % …), ook in de PDF
- **Logboek per object** volgens TB 80-2025 **Bijlage 1 (model logboek)**, te bewerken en af te drukken
  (Klanten › object › *Logboek*):
  - voorblad met foto van de sprinklerruimte (eigen foto per object, of een standaardfoto via
    Instellingen › Bedrijf & huisstijl, of het bestand `web/img/sprinklerruimte.jpg`)
  - 1.1 doel, 1.2 object- en contactgegevens (eigenaar, gebruiker, beheerder + backup, installatie- en
    onderhoudsbedrijf, met telefoon buiten werktijd), 1.3 installatiebeschikbaarheid
  - 2.1 logboekformulier (liggend) met datum, tijd begin/einde, Tnb, sprinklers buiten bedrijf, Rnb, RTnb,
    omschrijving, totaal niet beschikbaar, geregistreerde en vereiste beschikbaarheid en de 144-uurstoets
  - 2.2 componenten en onderhoudsmatrix, 2.3 (twee)wekelijkse tests, 2.4 rapportages van onderhoud
    (automatisch uit de app + derden), 2.5 inspecties, 2.6 onderbouwingen van afwijkingen
  - afgeronde rapporten worden automatisch in het logboek genoteerd (TB 80 §7.8.2); optioneel lege regels
    om met de hand verder in te vullen. Voorbeeld: `Voorbeeld-logboek.pdf`
- **Vervaldatum-bewaking** (TB 80 §7.2): waarschuwing bij onderhoud meer dan 2 maanden na de vervaldatum;
  bij "Afronden" schuift de vervaldatum door en wordt de matrix bij het object opgeslagen
- **Installatiebeschikbaarheid** (TB 80 §4.2) per object berekend uit de geregistreerde gebeurtenissen
- **PDF**: knop *Opslaan als PDF* opent een A4-rapport in de huisstijl. Kies in het afdrukvenster *Opslaan als PDF*;
  de bestandsnaam wordt automatisch `Rapport van Onderhoud RvO-2026-001 - Klantnaam.pdf`.

Alles is aanpasbaar via **Instellingen**: bedrijfsgegevens, logo, huisstijlkleur (standaard donkerrood),
rapportteksten en verklaringen, alle registratiebladen (incl. eigen componenttypen), de onderhoudsmatrix, onderhoudstypen,
intervallen, gebreken-categorieën, eindoordelen, monteurs, soorten afspraken en statussen.

## Starten

- **Windows:** dubbelklik op `Start Sprinklertechniek.bat` (vereist Python 3, https://www.python.org).
- **Mac/Linux:** `./start.sh` of `python3 server.py`

De browser opent vanzelf. Sluit het zwarte venster om te stoppen.

## Gegevens

- Alles wordt opgeslagen in `data/sprinklertechniek.json` (alleen op deze computer, geen internet nodig).
- Elke dag wordt automatisch een back-up gemaakt in `data/backups/`.
- Via *Instellingen › Gegevens & back-up* kun je een back-up downloaden/terugzetten en de 5 voorbeelden verwijderen.

## Bron

De rapportopbouw, registratiebladen, frequenties en de meerjaarlijkse taken zijn overgenomen uit
*Technisch Bulletin 80-2025 — Beheer en onderhoud van watervoerende VBB-systemen* (CCV, 01-12-2025).
Het bestand `web/tb80.js` bevat de registratiebladen uit Bijlage 3. Bijlage 3 staat uitbreiden toe; via
*Instellingen* kun je bladen en punten aanpassen of herstellen naar TB 80-2025.
