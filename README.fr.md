<div align="center">
  <img src="docs/brand/exadious.png" width="136" alt="Exadious">
  <h1>Exadious Scheduler</h1>
  <hr width="85%">
  <p>Planifiez le démarrage et l’arrêt de vos bots ASF.</p>
  <p>
    <img alt="Release 2.1.1.0" src="https://img.shields.io/badge/Release-2.1.1.0-E8212B?style=for-the-badge&amp;labelColor=1B191A">
    <img alt="ASF 7.0.0.12" src="https://img.shields.io/badge/ASF-7.0.0.12-242122?style=for-the-badge&amp;labelColor=B81721">
    <img alt=".NET 11" src="https://img.shields.io/badge/.NET-11-E8212B?style=for-the-badge&amp;labelColor=1B191A">
  </p>
  <p><a href="https://github.com/Exadious/EXA-Scheduler/releases/download/v2.1.1.0/EXA-Scheduler.zip">Télécharger</a> · <a href="https://github.com/Exadious/EXA-Scheduler/releases/tag/v2.1.1.0">Notes de version</a> · <a href="CHANGELOG.md">Historique</a></p>
  <p><a href="README.md">English</a> · <a href="README.de.md">Deutsch</a> · <strong>Français</strong> · <a href="README.ru.md">Русский</a></p>
</div>

## À propos du projet

Exadious Scheduler permet aux administrateurs ASF de définir des horaires pour chaque groupe de bots. Par exemple, tous les bots peuvent fonctionner du lundi au vendredi de 8 h à 22 h, heure du serveur.

## Fonctionnalités

<p align="left">
  <img width="367" src="docs/features/fr/clock.svg" alt="Planification cron — Réglez séparément le démarrage et l’arrêt.">&nbsp;&nbsp; <img width="367" src="docs/features/fr/user.svg" alt="Sélection des bots — Ciblez un bot, un groupe ou tous avec @ALL."></p>

<p align="left">
  <img width="367" src="docs/features/fr/edit.svg" alt="Gestion des horaires — Modifiez ou suspendez un horaire existant.">&nbsp;&nbsp; <img width="367" src="docs/features/fr/play.svg" alt="Actions manuelles — Lancez ou arrêtez les bots depuis ASF."></p>

## Installation et mise à jour

La version 2.1.1.0 cible ASF 7.0.0.12 et .NET 11. Arrêtez ASF, sauvegardez `BotScheduler.json` et consultez les [notes de migration](CHANGELOG.md). Décompressez [l’archive](EXA-Scheduler.zip) dans `plugins/`.

Avant la mise à jour, déplacez le dossier du plugin précédent hors de `plugins/`. Après extraction, copiez votre `BotScheduler.json` dans `plugins/EXA-Scheduler/`. Avec IPC activé, ouvrez `/EXA-Scheduler/` pour gérer les horaires.

**L’exemple active un horaire pour tous les bots.** Avant le démarrage, restaurez votre fichier à côté de la DLL ou créez `BotScheduler.json` avec `[]` pour une première installation. Démarrez ASF, vérifiez le journal et lancez `!scheduler list`.

## Commandes

| Élément | Description |
| --- | --- |
| `!scheduler list` | Lister les horaires |
| `!scheduler <name> new "<start>" "<stop>" @ALL` | Créer un horaire commun |
| `!scheduler <name> show` | Afficher les détails |
| `!scheduler <name> edit start "<cron>"` | Modifier le démarrage |
| `!scheduler <name> edit stop "<cron>"` | Modifier l’arrêt |
| `!scheduler <name> edit bots Bot1,Bot2` | Affecter les bots |
| `!scheduler <name> enable` | Activer |
| `!scheduler <name> disable` | Désactiver |
| `!scheduler <name> runstart` | Démarrer immédiatement |
| `!scheduler <name> runstop` | Arrêter immédiatement |
| `!scheduler <name> delete` | Supprimer l’horaire |

## Exemples

Les noms sont insensibles à la casse. La première ligne vise tous les bots. Les suivantes modifient les horaires et la sélection.

~~~text
!scheduler Workdays new "0 8 * * 1-5" "0 22 * * 1-5" @ALL
!scheduler Workdays edit start "30 7 * * 1-5"
!scheduler Workdays edit stop "0 23 * * 1-5"
!scheduler Workdays edit bots MainBot,AltBot
~~~

| Élément | Description |
| --- | --- |
| `0 8 * * *` | Tous les jours à 8 h |
| `0 22 * * *` | Tous les jours à 22 h |
| `0 */2 * * *` | Toutes les deux heures |
| `*/15 * * * *` | Toutes les 15 minutes |
| `0 8 * * 1-5` | Du lundi au vendredi à 8 h |
| `0 10 * * 6,0` | Le week-end à 10 h |

## Compilation

Installez le SDK .NET 11, extrayez [ASF-generic.zip](https://github.com/JustArchiNET/ArchiSteamFarm/releases/tag/7.0.0.12) et indiquez le chemin absolu du dossier contenant ArchiSteamFarm.dll.

~~~sh
dotnet build src -c Release -p:AsfDir="/path/to/ASF"
~~~

Copiez les fichiers du plugin depuis `src/bin/Release/net11.0` et le dossier `Localization` dans le répertoire du plugin.

> Fourni en l’état, sans garantie. Utilisation à vos risques et périls. L’auteur décline toute responsabilité pour les dommages directs ou indirects.

## Contributeurs

Exadious

<div align="center">

EXADIOUS

BUILDING TOOLS. CREATING EXPERIENCES.

Made with passion by Exadious.

</div>
