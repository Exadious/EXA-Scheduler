<div align="center">
  <img src="docs/brand/exadious.png" width="136" alt="Exadious">
  <h1>Exadious Scheduler</h1>
  <hr width="85%">
  <p>Run ArchiSteamFarm bots on a timetable that fits your server.</p>
  <p>
    <img alt="Release 2.1.1.0" src="https://img.shields.io/badge/Release-2.1.1.0-E8212B?style=for-the-badge&amp;labelColor=1B191A">
    <img alt="ASF 7.0.0.12" src="https://img.shields.io/badge/ASF-7.0.0.12-242122?style=for-the-badge&amp;labelColor=B81721">
    <img alt=".NET 11" src="https://img.shields.io/badge/.NET-11-E8212B?style=for-the-badge&amp;labelColor=1B191A">
  </p>
  <p><a href="https://github.com/Exadious/EXA-Scheduler/releases/download/v2.1.1.0/EXA-Scheduler.zip">Download</a> · <a href="https://github.com/Exadious/EXA-Scheduler/releases/tag/v2.1.1.0">Release notes</a> · <a href="#commands">Commands</a> · <a href="CHANGELOG.md">Changelog</a></p>
  <p><strong>English</strong> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a></p>
</div>

## About the project

ASF operators can give a group of bots a regular window of activity. For example, a weekday schedule can start every bot at 08:00 and stop them at 22:00 in the server’s local time.

## Features

<p align="left">
  <img width="367" src="docs/features/en/clock.svg" alt="Cron schedules — Set separate start and stop times.">&nbsp;&nbsp; <img width="367" src="docs/features/en/user.svg" alt="Bot selection — Target one bot, a group or every bot with @ALL."></p>

<p align="left">
  <img width="367" src="docs/features/en/edit.svg" alt="Schedule controls — Edit or pause a schedule without deleting it.">&nbsp;&nbsp; <img width="367" src="docs/features/en/play.svg" alt="Manual actions — Run a start or stop action from ASF."></p>

## Compatibility and upgrades

Version 2.1.1.0 targets ASF 7.0.0.12 (.NET 11). See the [changelog](CHANGELOG.md) for migration steps. Keep your existing BotScheduler.json. For a fresh install, create this file with an empty JSON array (`[]`) in the plugin folder. The repository sample contains an enabled schedule for all bots.

## Build from source

Install the .NET 11 SDK and unpack [ASF-generic.zip](https://github.com/JustArchiNET/ArchiSteamFarm/releases/tag/7.0.0.12). Run this command from the repository root with the absolute path to the folder containing ArchiSteamFarm.dll.

```sh
dotnet build src -c Release -p:AsfDir="/path/to/ASF"
```

Copy the plugin files from `src/bin/Release/net11.0` and the supplied Localization folder into the plugin directory.

## Installation

1. Download [EXA-Scheduler.zip](EXA-Scheduler.zip) for ASF 7.
2. Navigate to the plugins directory of your ArchiSteamFarm installation.
3. Stop ASF. For upgrades, move the previous scheduler folder outside plugins and keep its BotScheduler.json.
4. Extract the ZIP into plugins/. It contains the EXA-Scheduler folder. Before starting ASF, replace any enabled sample schedule in `BotScheduler.json` with your saved configuration or an empty array (`[]`).

Your directory structure should look similar to this:

```text
ArchiSteamFarm/
├── config/
├── plugins/
│   └── EXA-Scheduler/
│       ├── EXAScheduler.dll
│       └── ...
├── logs/
└── ArchiSteamFarm.exe
```

5. Restart ArchiSteamFarm.
6. Check the ASF log to verify that the plugin has been loaded successfully. Run `!scheduler list` to review the active configuration.

---

## Commands

| Command                                         | Description                   |
| ----------------------------------------------- | ----------------------------- |
| `!scheduler list`                               | List all configured schedules |
| `!scheduler <name> new "<start>" "<stop>" @ALL` | Create a new schedule         |
| `!scheduler <name> show`                        | Show schedule details         |
| `!scheduler <name> edit start "<cron>"`         | Change start cron             |
| `!scheduler <name> edit stop "<cron>"`          | Change stop cron              |
| `!scheduler <name> edit bots Bot1,Bot2`         | Assign bots                   |
| `!scheduler <name> enable`                      | Enable schedule               |
| `!scheduler <name> disable`                     | Disable schedule              |
| `!scheduler <name> runstart`                    | Execute start immediately     |
| `!scheduler <name> runstop`                     | Execute stop immediately      |
| `!scheduler <name> delete`                      | Delete schedule               |

---

## Examples

### Start all bots every weekday at 08:00 and stop them at 22:00

```text
!scheduler Workdays new "0 8 * * 1-5" "0 22 * * 1-5" @ALL
```

### Start at 07:30 instead

```text
!scheduler Workdays edit start "30 7 * * 1-5"
```

### Stop at 23:00

```text
!scheduler Workdays edit stop "0 23 * * 1-5"
```

### Use only specific bots

```text
!scheduler Workdays edit bots MainBot,AltBot
```

### Disable the schedule

```text
!scheduler Workdays disable
```

### Enable it again

```text
!scheduler Workdays enable
```

### Execute immediately

```text
!scheduler Workdays runstart
!scheduler Workdays runstop
```

---

## Cron Expressions

Exadious Scheduler uses the standard **cron** format:

```text
┌──────── minute (0-59)
│ ┌────── hour (0-23)
│ │ ┌──── day of month (1-31)
│ │ │ ┌── month (1-12)
│ │ │ │ ┌─ day of week (0-7)
│ │ │ │ │
* * * * *
```

Example:

```text
0 8 * * 1-5
```

Meaning:

* Minute: **0**
* Hour: **08**
* Every day of the month
* Every month
* Monday through Friday

Useful examples:

| Expression     | Meaning            |
| -------------- | ------------------ |
| `0 8 * * *`    | Every day at 08:00 |
| `0 22 * * *`   | Every day at 22:00 |
| `0 */2 * * *`  | Every 2 hours      |
| `*/15 * * * *` | Every 15 minutes   |
| `0 8 * * 1-5`  | Weekdays at 08:00  |
| `0 10 * * 6,0` | Weekends at 10:00  |

---

## Notes

* Schedule names are case-insensitive.
* A schedule can control one or many bots.
* Use `@ALL` to target every configured ASF bot.
* Cron expressions are evaluated using the server's local time.

---

## Disclaimer

> This plugin is provided on **AS-IS** basis, without any guarantee at all. Author is not responsible for any harm, direct or indirect, that may be caused by using this plugin. You use this plugin at your own risk.

## Contributors

Exadious

<div align="center">

EXADIOUS

BUILDING TOOLS. CREATING EXPERIENCES.

Made with passion by Exadious.

</div>

## Dashboard (2.1.0)

With ASF stopped, extract the plugin directory into `plugins/` and keep your existing BotScheduler.json. Enable IPC and open `/EXA-Scheduler/index.html` on your ASF server. Restrict IPC access to trusted users. The German dashboard supports creating, editing, renaming, pausing, resuming and deleting schedules. New schedules default to paused. Enabling a schedule can immediately trigger missed actions. Times use the server's time zone.
