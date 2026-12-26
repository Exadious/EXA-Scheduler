<div align="center">
  <img src="docs/brand/exadious.png" width="136" alt="Exadious">
  <h1>BotScheduler</h1>
  <hr width="85%">
  <p>Starte und stoppe deine ASF-Bots nach einem Zeitplan.</p>
  <p>
    <img alt="Release 2.0.0.0" src="https://img.shields.io/badge/Release-2.0.0.0-E8212B?style=for-the-badge&amp;labelColor=1B191A">
    <img alt="ASF 7.0.0.12" src="https://img.shields.io/badge/ASF-7.0.0.12-242122?style=for-the-badge&amp;labelColor=B81721">
    <img alt=".NET 11" src="https://img.shields.io/badge/.NET-11-E8212B?style=for-the-badge&amp;labelColor=1B191A">
  </p>
  <p><a href="https://github.com/Exadious/ASF-Scheduler/releases/download/v2.0.0.0/ASF-BotScheduler.zip">Download</a> · <a href="https://github.com/Exadious/ASF-Scheduler/releases/tag/v2.0.0.0">Versionshinweise</a> · <a href="CHANGELOG.md">Änderungen</a></p>
  <p><a href="README.md">English</a> · <strong>Deutsch</strong> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a></p>
</div>

## Über das Projekt

Mit BotScheduler können ASF-Betreiber die Laufzeiten einzelner Botgruppen festlegen. Beispielsweise lassen sich alle Bots werktags um 08:00 Uhr starten und um 22:00 Uhr nach Serverzeit stoppen.

## Funktionen

<p align="left">
  <img width="367" src="docs/features/de/clock.svg" alt="Cron-Zeitpläne — Lege Start und Stopp getrennt fest.">&nbsp;&nbsp; <img width="367" src="docs/features/de/user.svg" alt="Bot-Auswahl — Wähle einzelne Bots, Gruppen oder alle mit @ALL."></p>

<p align="left">
  <img width="367" src="docs/features/de/edit.svg" alt="Verwaltung — Ändere oder pausiere bestehende Zeitpläne.">&nbsp;&nbsp; <img width="367" src="docs/features/de/play.svg" alt="Manuelle Aktionen — Starte oder stoppe Bots sofort über ASF."></p>

## Installation und Aktualisierung

Version 2.0.0.0 ist für ASF 7.0.0.12 und .NET 11 vorgesehen. Stoppe ASF und sichere `BotScheduler.json`. Beachte die [Migrationshinweise](CHANGELOG.md). Entpacke [das Archiv](ASF-BotScheduler.zip) nach `plugins/ArchiSteamFarm.CustomPlugins.BotScheduler/`.

**Das Beispiel aktiviert einen Zeitplan für alle Bots.** Ersetze die Datei neben der DLL vor dem Start durch deine Sicherung oder lege bei einer Neuinstallation `BotScheduler.json` mit `[]` an. Starte ASF, prüfe das Protokoll und rufe `!scheduler list` auf.

## Befehle

| Eintrag | Beschreibung |
| --- | --- |
| `!scheduler list` | Zeitpläne anzeigen |
| `!scheduler <name> new "<start>" "<stop>" @ALL` | Zeitplan für alle anlegen |
| `!scheduler <name> show` | Details anzeigen |
| `!scheduler <name> edit start "<cron>"` | Start ändern |
| `!scheduler <name> edit stop "<cron>"` | Stopp ändern |
| `!scheduler <name> edit bots Bot1,Bot2` | Bots zuweisen |
| `!scheduler <name> enable` | Aktivieren |
| `!scheduler <name> disable` | Deaktivieren |
| `!scheduler <name> runstart` | Sofort starten |
| `!scheduler <name> runstop` | Sofort stoppen |
| `!scheduler <name> delete` | Zeitplan löschen |

## Beispiele

Groß- und Kleinschreibung spielen bei Namen keine Rolle. Die erste Zeile gilt für alle Bots. Die weiteren Zeilen ändern Zeiten und Auswahl.

~~~text
!scheduler Workdays new "0 8 * * 1-5" "0 22 * * 1-5" @ALL
!scheduler Workdays edit start "30 7 * * 1-5"
!scheduler Workdays edit stop "0 23 * * 1-5"
!scheduler Workdays edit bots MainBot,AltBot
~~~

| Eintrag | Beschreibung |
| --- | --- |
| `0 8 * * *` | Täglich um 08:00 |
| `0 22 * * *` | Täglich um 22:00 |
| `0 */2 * * *` | Alle zwei Stunden |
| `*/15 * * * *` | Alle 15 Minuten |
| `0 8 * * 1-5` | Montag bis Freitag um 08:00 |
| `0 10 * * 6,0` | Am Wochenende um 10:00 |

## Kompilieren

Installiere das .NET 11 SDK, entpacke [ASF-generic.zip](https://github.com/JustArchiNET/ArchiSteamFarm/releases/tag/7.0.0.12) und gib den absoluten Ordnerpfad zu ArchiSteamFarm.dll an.

~~~sh
dotnet build src -c Release -p:AsfDir="/path/to/ASF"
~~~

Kopiere die Plugin-Dateien aus `src/bin/Release/net11.0` und den Ordner `Localization` ins Plugin-Verzeichnis.

> Ohne Gewähr. Die Nutzung erfolgt auf eigenes Risiko. Der Autor übernimmt keine Haftung für direkte oder indirekte Schäden.

## Mitwirkende

Exadious

<div align="center">

EXADIOUS

BUILDING TOOLS. CREATING EXPERIENCES.

Made with passion by Exadious.

</div>
