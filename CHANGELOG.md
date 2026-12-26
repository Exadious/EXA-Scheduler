# Changelog

## 2.1.1.0

- Show Exadious Scheduler in ASF, the dashboard and logs. Existing URLs, plugin folder and schedules remain unchanged.

## 2.1.0.0

- EXA-Scheduler adds schedule management at `/EXA-Scheduler/` through ASF IPC, including a seven-day preview and 14 themes.
- Stop ASF and move the previous scheduler folder outside plugins. Extract EXA-Scheduler.zip into plugins/ and copy the saved BotScheduler.json into plugins/EXA-Scheduler/ before restarting. Never load both versions together.
- Existing commands and schedule files remain compatible. The archive excludes the sample schedule.

## 2.0.0.0 (2026-12-17)

- Ported EXA-Scheduler to ArchiSteamFarm 7.0.0.12 and .NET 11. ASF 6 users should stay on 1.0.0.0.
- Replaced IBotCommand2 with IBotCommand and EAccess with EBotUserAccess. Scheduler commands still require Master or Owner.
- Updated OnLoaded and OnBotCommand to accept cancellation tokens.
- Recovered the C# source from the original DLL and added a buildable project.
- Preserved the schedule format and five translations. The ZIP excludes BotScheduler.json to protect existing schedules.

### Upgrade

Stop ASF, back up your plugin folder outside plugins, then extract the 2.0 release archive into the existing scheduler folder, replacing the old binaries. Keep BotScheduler.json. Restart ASF and check the loaded schedule count. Check other plugins for ASF 7 compatibility separately.

### Verification

Release build with .NET SDK 11.0.101. ASF 7.0.0.12 generic on Windows loaded the plugin and one sample schedule. Live Steam actions and Linux Docker were not tested.

## 1.0.0.0

Original binary release for ASF 6.
