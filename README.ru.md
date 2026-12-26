<div align="center">
  <img src="docs/brand/exadious.png" width="136" alt="Exadious">
  <h1>Exadious Scheduler</h1>
  <hr width="85%">
  <p>Настройте запуск и остановку ботов ASF по расписанию.</p>
  <p>
    <img alt="Release 2.1.1.0" src="https://img.shields.io/badge/Release-2.1.1.0-E8212B?style=for-the-badge&amp;labelColor=1B191A">
    <img alt="ASF 7.0.0.12" src="https://img.shields.io/badge/ASF-7.0.0.12-242122?style=for-the-badge&amp;labelColor=B81721">
    <img alt=".NET 11" src="https://img.shields.io/badge/.NET-11-E8212B?style=for-the-badge&amp;labelColor=1B191A">
  </p>
  <p><a href="https://github.com/Exadious/EXA-Scheduler/releases/download/v2.1.1.0/EXA-Scheduler.zip">Скачать</a> · <a href="https://github.com/Exadious/EXA-Scheduler/releases/tag/v2.1.1.0">Описание версии</a> · <a href="CHANGELOG.md">История изменений</a></p>
  <p><a href="README.md">English</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <strong>Русский</strong></p>
</div>

## О проекте

Exadious Scheduler позволяет администраторам ASF задавать часы работы групп ботов. Например, все боты могут работать по будням с 08:00 до 22:00 по времени сервера.

## Возможности

<p align="left">
  <img width="367" src="docs/features/ru/clock.svg" alt="Расписание cron — Задайте время запуска и остановки отдельно.">&nbsp;&nbsp; <img width="367" src="docs/features/ru/user.svg" alt="Выбор ботов — Выберите одного, группу или всех через @ALL."></p>

<p align="left">
  <img width="367" src="docs/features/ru/edit.svg" alt="Управление — Меняйте расписание или ставьте его на паузу.">&nbsp;&nbsp; <img width="367" src="docs/features/ru/play.svg" alt="Ручное управление — Запускайте и останавливайте ботов через ASF."></p>

## Установка и обновление

Версия 2.1.1.0 рассчитана на ASF 7.0.0.12 и .NET 11. Остановите ASF, сохраните `BotScheduler.json` и прочтите [инструкции по переходу](CHANGELOG.md). Распакуйте [архив](EXA-Scheduler.zip) в `plugins/`.

Перед обновлением переместите старую папку плагина за пределы `plugins/`. После распаковки скопируйте сохранённый файл `BotScheduler.json` в `plugins/EXA-Scheduler/`. Включите IPC и откройте `/EXA-Scheduler/` для управления расписаниями.

**В примере включено расписание для всех ботов.** До запуска восстановите файл рядом с DLL или создайте `BotScheduler.json` с содержимым `[]` при первой установке. Запустите ASF, проверьте журнал и выполните `!scheduler list`.

## Команды

| Параметр | Описание |
| --- | --- |
| `!scheduler list` | Список расписаний |
| `!scheduler <name> new "<start>" "<stop>" @ALL` | Создать общее расписание |
| `!scheduler <name> show` | Показать подробности |
| `!scheduler <name> edit start "<cron>"` | Изменить запуск |
| `!scheduler <name> edit stop "<cron>"` | Изменить остановку |
| `!scheduler <name> edit bots Bot1,Bot2` | Выбрать ботов |
| `!scheduler <name> enable` | Включить |
| `!scheduler <name> disable` | Отключить |
| `!scheduler <name> runstart` | Запустить сейчас |
| `!scheduler <name> runstop` | Остановить сейчас |
| `!scheduler <name> delete` | Удалить расписание |

## Примеры

Регистр в названиях не учитывается. Первая строка задаёт расписание для всех ботов. Остальные меняют время и состав группы.

~~~text
!scheduler Workdays new "0 8 * * 1-5" "0 22 * * 1-5" @ALL
!scheduler Workdays edit start "30 7 * * 1-5"
!scheduler Workdays edit stop "0 23 * * 1-5"
!scheduler Workdays edit bots MainBot,AltBot
~~~

| Параметр | Описание |
| --- | --- |
| `0 8 * * *` | Ежедневно в 08:00 |
| `0 22 * * *` | Ежедневно в 22:00 |
| `0 */2 * * *` | Каждые два часа |
| `*/15 * * * *` | Каждые 15 минут |
| `0 8 * * 1-5` | По будням в 08:00 |
| `0 10 * * 6,0` | По выходным в 10:00 |

## Сборка

Установите .NET 11 SDK, распакуйте [ASF-generic.zip](https://github.com/JustArchiNET/ArchiSteamFarm/releases/tag/7.0.0.12) и укажите полный путь к каталогу с ArchiSteamFarm.dll.

~~~sh
dotnet build src -c Release -p:AsfDir="/path/to/ASF"
~~~

Скопируйте файлы плагина из `src/bin/Release/net11.0` и папку `Localization` в каталог плагина.

> Плагин предоставляется как есть, без гарантий. Используйте на свой риск. Автор не отвечает за прямой или косвенный ущерб.

## Участники

Exadious

<div align="center">

EXADIOUS

BUILDING TOOLS. CREATING EXPERIENCES.

Made with passion by Exadious.

</div>
