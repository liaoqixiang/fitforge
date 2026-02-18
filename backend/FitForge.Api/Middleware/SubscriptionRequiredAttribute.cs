using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Middleware;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class SubscriptionRequiredAttribute : Attribute, IAsyncActionFilter
{
    private readonly SubscriptionTier _minimumTier;

    public SubscriptionRequiredAttribute(SubscriptionTier minimumTier = SubscriptionTier.Premium)
    {
        _minimumTier = minimumTier;
    }

    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
        var userId = context.HttpContext.User.GetUserId();

        var subscription = await db.Subscriptions.FirstOrDefaultAsync(s =>
            s.UserId == userId &&
            s.Status == SubscriptionStatus.Active &&
            s.CurrentPeriodEnd > DateTime.UtcNow);

        if (subscription == null || subscription.Tier < _minimumTier)
        {
            context.Result = new ObjectResult(new { error = "Active subscription required", requiredTier = _minimumTier.ToString() })
            {
                StatusCode = 402
            };
            return;
        }

        await next();
    }
}

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class TrainerRoleRequiredAttribute : Attribute, IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
        var userId = context.HttpContext.User.GetUserId();

        var user = await db.Users.FindAsync(userId);
        if (user == null || (user.Role != UserRole.Trainer && user.Role != UserRole.Admin))
        {
            context.Result = new ObjectResult(new { error = "Trainer access required" })
            {
                StatusCode = 403
            };
            return;
        }

        await next();
    }
}
