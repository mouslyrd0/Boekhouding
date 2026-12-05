# Sprinklertechniek — planning & onderhoudsrapporten

Lokale webapplicatie (draait op `http://localhost:8080`) voor:

- **Planning** van afspraken bij klanten (maandkalender + lijst, per monteur te filteren, kleur per soort afspraak)
- **Klanten & objecten** met installatiegegevens, aanwezige componenten en kleppenstations
- **Rapport van Onderhoud** volgens **TB 80-2025 Bijlage 3 (normatief)**, in de verplichte volgorde:
  - *Deel A — Algemeen*: 1 locatie, 2 algemeen (productcertificatie, uitgevoerd onderhoud, onderaannemers),
    3 uitgangspunten/basisinformatie, 4 uitsluitingen, 5 aandachtspunten (brand sinds vorig onderhoud),
    6 samenvatting (ja/nee/nvt), 7 gebreken die kunnen wachten, 8 gebreken die niet kunnen wachten,
    9 acties eigenaar, 10 opmerkingen, 11 verklaring + ondertekening
  - *Deel B — Onderhoudsmatrix*: meerjaarlijkse taken uit hoofdstuk 8 met "laatst onderhouden" en "uiterlijk volgende"
  - *Deel C — Registratiebladen*: alle 59 registratiebladen (563 punten) letterlijk uit Bijlage 3, alleen voor de
    componenten die het object heeft; per alarmklep een eigen blad; metingen met vereiste én gemeten waarde
  - (twee)wekelijkse test en controle (hoofdstuk 6/8), jaarlijks en meerjaarlijks onderhoud
- **Vervaldatum-bewaking** (TB 80 §7.2): waarschuwing bij onderhoud meer dan 2 maanden na de vervaldatum;
  bij "Afronden" schuift de vervaldatum door en wordt de matrix bij het object opgeslagen
- **Installatiebeschikbaarheid** (TB 80 §4.2) per object berekend uit de geregistreerde gebeurtenissen
- **PDF**: knop *Opslaan als PDF* opent een A4-rapport in de huisstijl. Kies in het afdrukvenster *Opslaan als PDF*;
  de bestandsnaam wordt automatisch `Rapport van Onderhoud RvO-2026-001 - Klantnaam.pdf`.

Alles is aanpasbaar via **Instellingen**: bedrijfsgegevens, logo, huisstijlkleur (standaard donkerrood),
rapportteksten en verklaringen, alle registratiebladen, de onderhoudsmatrix, onderhoudstypen, intervallen,
componenten, kleptypen, gebreken-categorieën, eindoordelen, monteurs, soorten afspraken en statussen.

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
