using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace EXAScheduler;

public sealed partial class EXASchedulerPlugin
{
    static void Check(bool success, string name)
    {
        if (!success) throw new Exception(name);
        Console.WriteLine("OK " + name);
    }

    static async Task Main()
    {
        var now = new DateTime(2026, 12, 26, 10, 0, 0);
        var plan = new Plan("Test", "0 8 * * 1-5", "0 22 * * 1-5", "Bot1,Bot2", false);
        Check(Preview(plan.StartCron, true, now).Next == "202612280800", "Monday");
        Check(Preview(plan.StartCron, false, now).Next == null, "Paused");
        Check(Preview(plan.StartCron, true, now, plan.StartCron).Next == null, "Stop priority");
        var plugin = new EXASchedulerPlugin();
        var controller = new SchedulerController(plugin) {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }
        };
        var create = new PlanChange("create", null, plan);
        Check(await controller.Update(create) is ObjectResult {StatusCode:403}, "Missing header");
        controller.Request.Headers["X-EXA-Scheduler"] = "1";
        Check(await controller.Update(create) is OkObjectResult, "Create");
        Check(await plugin.Change(create) != null, "Duplicate");
        Check(await plugin.Change(new("edit", plan, plan with {StartCron="0 25 * * *"})) != null, "Invalid cron");
        Check(await plugin.Change(new("edit", plan, plan with {BotNames=" "})) != null, "Empty bots");
        var active = plan with {Name="Weekend", Enabled=true, BotNames="@ALL", StartCron="0 9 * * 6"};
        Check(await plugin.Change(new("edit", plan, active)) == null, "Rename and enable");
        Check(await plugin.Change(new("delete", plan, null)) != null, "Stale request");
        var reloaded = new EXASchedulerPlugin();
        await reloaded.LoadSchedules();
        Check(reloaded.Schedules["Weekend"].Enabled, "Reload");
        var paused = active with {Enabled=false};
        Check(await reloaded.Change(new("edit", active, paused)) == null, "Pause");
        var snapshot = JsonSerializer.Serialize(await reloaded.Snapshot());
        Check(snapshot.Contains("Weekend") && snapshot.Contains("\"NextStart\":null"), "Snapshot");
        Check(await reloaded.Change(new("delete", paused, null)) == null, "Delete");
        await plugin.LoadSchedules();
        Check(plugin.Schedules.Count == 0, "Empty after reload");
    }
}
