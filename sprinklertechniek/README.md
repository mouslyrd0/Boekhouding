# Sprinklertechniek — planning & onderhoudsrapporten

Lokale webapplicatie (draait op `http://localhost:8080`) voor:

- **Planning** van afspraken bij klanten (maandkalender + lijst, per monteur te filteren, kleur per soort afspraak)
- **Klanten & objecten** met installatiegegevens, aanwezige componenten en kleppenstations
- **Onderhoudsrapporten** volgens de opbouw van **TB 80-2025** (CCV) / NEN-EN 12845:
  checklist per interval (kwartaal, halfjaar, jaar, 3-, 10-, 15- en 25-jaarlijks), kleppenstations,
  metingen, tekortkomingen (ernstig / tekortkoming / aanbeveling), materialen, conclusie en
  handtekeningen (tekenen met muis, pen of vinger)
- **PDF**: knop *Opslaan als PDF* opent een A4-rapport in de huisstijl. Kies in het afdrukvenster *Opslaan als PDF*;
  de bestandsnaam wordt automatisch `Onderhoudsrapport OR-2026-001 - Klantnaam.pdf`.

Alles is aanpasbaar via **Instellingen**: bedrijfsgegevens, logo, huisstijlkleur (standaard donkerrood),
rapportteksten, het complete checklist-sjabloon, onderhoudstypen, intervallen, componenten,
categorieën, conclusies, monteurs, soorten afspraken en statussen.

## Starten

- **Windows:** dubbelklik op `Start Sprinklertechniek.bat` (vereist Python 3, https://www.python.org).
- **Mac/Linux:** `./start.sh` of `python3 server.py`

De browser opent vanzelf. Sluit het zwarte venster om te stoppen.

## Gegevens

- Alles wordt opgeslagen in `data/sprinklertechniek.json` (alleen op deze computer, geen internet nodig).
- Elke dag wordt automatisch een back-up gemaakt in `data/backups/`.
- Via *Instellingen › Gegevens & back-up* kun je een back-up downloaden/terugzetten en de 5 voorbeelden verwijderen.

## Let op: TB 80-2025

Het checklist-sjabloon volgt de opbouw en onderhoudsfrequenties van TB 80 / NEN-EN 12845, inclusief de
onderdelen die in 2025 zijn toegevoegd (schuim, watermist, blusmonitoren en conditiegebonden onderhoud).
Leg het naast jullie eigen exemplaar van TB 80-2025 en het modelonderhoudsrapport van het CCV,
en pas formuleringen of punten waar nodig aan in *Instellingen › Checklist-sjabloon*.
