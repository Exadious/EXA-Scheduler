using System;
using System.Linq;
using System.IO;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using ArchiSteamFarm.IPC.Controllers.Api;
using ArchiSteamFarm.IPC.Responses;
using ArchiSteamFarm.Plugins.Interfaces;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;

namespace EXAScheduler;

public sealed partial class EXASchedulerPlugin : IWebInterface, IWebServiceProvider
{
    public string WebPath => "/EXA-Scheduler";
    public void OnConfiguringServices(IServiceCollection services) => services.AddSingleton(this);

    public void OnConfiguringEndpoints(IApplicationBuilder app) => app.Use(async (context, next) =>
    {
        if (context.Request.Path.Equals(WebPath) || context.Request.Path.Equals(WebPath + "/"))
        {
            context.Response.Redirect(context.Request.PathBase + WebPath + "/index.html");
            return;
        }
        await next(context);
    });

    internal static (bool Valid, string? Next) Preview(string cron, bool enabled, DateTime now, string? exclude = null)
    {
        if (!CronSchedule.TryParse(cron, out var schedule, out _)) return (false, null);
        if (!enabled) return (true, null);

        CronSchedule? blocked = null;
        if (exclude != null) CronSchedule.TryParse(exclude, out blocked, out _);
        var limit = now.AddDays(7);
        var time = new DateTime(now.Year, now.Month, now.Day, now.Hour, now.Minute, 0).AddMinutes(1);
        while (time <= limit)
        {
            if (schedule.IsMatch(time) && blocked?.IsMatch(time) != true && !TimeZoneInfo.Local.IsInvalidTime(time))
                return (true, GetFireKey(time));
            time = time.AddMinutes(1);
        }
        return (true, null);
    }

    internal async Task<string?> Change(PlanChange request)
    {
        var before = request.Before;
        var after = request.After;
        if (request.Action switch {
            "create" => before != null || after == null,
            "edit" => before == null || after == null,
            "delete" => before == null || after != null,
            _ => true
        }) return "Ungültige Aktion.";

        if (before != null && string.IsNullOrWhiteSpace(before.Name)) return "Name fehlt.";
        if (after != null)
        {
            if (string.IsNullOrWhiteSpace(after.Name) || after.Name.Length > 100 ||
                after.Name != after.Name.Trim() || after.Name.Any(char.IsControl) ||
                after.Name.IndexOfAny(['{','}','"','\\']) >= 0) return "Ungültiger Name.";
            if (string.IsNullOrWhiteSpace(after.BotNames) || after.BotNames.Length > 1024 ||
                after.BotNames.Split(',').Any(bot => !Regex.IsMatch(bot, @"\A@?[\p{L}\p{N}_.-]+\z")))
                return "Botnamen durch Kommas trennen, z. B. Bot1,Bot2 oder @ALL.";
            if (!ValidCron(after.StartCron)) return "Ungültiger Start-Cron.";
            if (!ValidCron(after.StopCron)) return "Ungültiger Stopp-Cron.";
        }

        await StorageSemaphore.WaitAsync();
        try
        {
            ScheduleEntry? old = null;
            if (before != null && (!Schedules.TryGetValue(before.Name, out old) ||
                before != new Plan(old.Name, old.StartCron, old.StopCron, old.BotNames, old.Enabled)))
                return "Plan wurde inzwischen geändert. Bitte aktualisieren.";
            if (after != null && Schedules.TryGetValue(after.Name, out var existing) && existing != old)
                return "Dieser Name ist bereits vergeben.";

            if (old != null) Schedules.Remove(old.Name);
            if (after != null) Schedules[after.Name] = new ScheduleEntry {
                Name = after.Name, StartCron = after.StartCron, StopCron = after.StopCron,
                BotNames = after.BotNames, Enabled = after.Enabled,
                LastStartFireKey = old?.LastStartFireKey, LastStopFireKey = old?.LastStopFireKey
            };
            try { SaveSchedules(); }
            catch
            {
                if (after != null) Schedules.Remove(after.Name);
                if (old != null) Schedules[old.Name] = old;
                throw;
            }
            return null;
        }
        finally { StorageSemaphore.Release(); }
    }

    private static bool ValidCron(string cron) => !string.IsNullOrWhiteSpace(cron) &&
        cron.Length <= 200 && Regex.IsMatch(cron, @"\A[0-9*/ ,\-]+\z") &&
        CronSchedule.TryParse(cron, out _, out _);
    internal async Task<object> Snapshot()
    {
        await StorageSemaphore.WaitAsync();
        ScheduleEntry[] entries;
        try
        {
            entries = Schedules.Values.OrderBy(s => s.Name).Select(s => new ScheduleEntry {
                Name = s.Name, BotNames = s.BotNames, Enabled = s.Enabled,
                StartCron = s.StartCron, StopCron = s.StopCron,
                LastStartFireKey = s.LastStartFireKey, LastStopFireKey = s.LastStopFireKey
            }).ToArray();
        }
        finally { StorageSemaphore.Release(); }

        var now = DateTime.Now;
        return new {
            ServerTime = GetFireKey(now), Zone = TimeZoneInfo.Local.Id,
            Schedules = entries.Select(s => {
                var start = Preview(s.StartCron, s.Enabled, now, s.StopCron);
                var stop = Preview(s.StopCron, s.Enabled, now);
                bool valid = start.Valid && stop.Valid;
                return new { s.Name, s.BotNames, s.Enabled, s.StartCron, s.StopCron,
                    s.LastStartFireKey, s.LastStopFireKey, Valid = valid,
                    NextStart = valid ? start.Next : null, NextStop = valid ? stop.Next : null };
            }).ToArray()
        };
    }
}

public sealed record Plan(string Name, string StartCron, string StopCron, string BotNames, bool Enabled);
public sealed record PlanChange(string Action, Plan? Before, Plan? After);

[Route("/Api/EXA-Scheduler")]
public sealed class SchedulerController(EXASchedulerPlugin plugin) : ArchiController
{
    [HttpPost("Dashboard")]
    [RequestSizeLimit(16384)]
    [Consumes("application/json")]
    public async Task<IActionResult> Update([FromBody] PlanChange request)
    {
        if (Request.Headers["X-EXA-Scheduler"].ToString() != "1" ||
            Request.Headers["Sec-Fetch-Site"].ToString() == "cross-site")
            return StatusCode(403, new GenericResponse(false, "Anfrage abgelehnt."));
        try
        {
            var error = await plugin.Change(request);
            if (error != null) return BadRequest(new GenericResponse(false, error));
            return Ok(new GenericResponse(true));
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return StatusCode(500, new GenericResponse(false, "BotScheduler.json konnte nicht gespeichert werden."));
        }
    }
    [HttpGet("Dashboard")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Dashboard() => Ok(new GenericResponse<object>(await plugin.Snapshot()));
}
