using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Services;

public class UsageService
{
    private readonly AppDbContext _db;

    public UsageService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<bool> HasActiveSubscriptionAsync(Guid userId, SubscriptionTier minimumTier = SubscriptionTier.Premium)
    {
        return await _db.Subscriptions.AnyAsync(s =>
            s.UserId == userId &&
            s.Status == SubscriptionStatus.Active &&
            s.Tier >= minimumTier &&
            s.CurrentPeriodEnd > DateTime.UtcNow);
    }

    public async Task<SubscriptionTier> GetUserTierAsync(Guid userId)
    {
        var subscription = await _db.Subscriptions.FirstOrDefaultAsync(s =>
            s.UserId == userId &&
            s.Status == SubscriptionStatus.Active &&
            s.CurrentPeriodEnd > DateTime.UtcNow);

        return subscription?.Tier ?? SubscriptionTier.Free;
    }

    public async Task<bool> CanAccessWorkoutAsync(Guid userId, Guid workoutId)
    {
        var workout = await _db.Workouts.FindAsync(workoutId);
        if (workout == null) return false;
        if (!workout.IsPremium) return true;

        var tier = await GetUserTierAsync(userId);
        if (tier >= SubscriptionTier.Premium) return true;

        // Free users: check weekly limit (3 workouts/week)
        var startOfWeek = DateTimeOffset.UtcNow.Date.AddDays(-(int)DateTimeOffset.UtcNow.DayOfWeek);
        var weeklyCount = await _db.WorkoutCompletions
            .CountAsync(c => c.UserId == userId && c.CompletedAt >= startOfWeek);

        return weeklyCount < 3;
    }
}
