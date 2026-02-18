using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Services;

public class ProgressService
{
    private readonly AppDbContext _db;

    public ProgressService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<WorkoutCompletion> CompleteWorkoutAsync(Guid userId, Guid workoutId, int durationMinutes, int caloriesBurned, int? rating, string? notes)
    {
        var completion = new WorkoutCompletion
        {
            UserId = userId,
            WorkoutId = workoutId,
            DurationMinutes = durationMinutes,
            CaloriesBurned = caloriesBurned,
            Rating = rating,
            Notes = notes
        };

        _db.WorkoutCompletions.Add(completion);
        await _db.SaveChangesAsync();
        return completion;
    }

    public async Task<List<WorkoutCompletion>> GetHistoryAsync(Guid userId, int page = 1, int limit = 20)
    {
        return await _db.WorkoutCompletions
            .Include(c => c.Workout).ThenInclude(w => w.Trainer).ThenInclude(t => t.User)
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.CompletedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync();
    }

    public async Task<object> GetStatsAsync(Guid userId)
    {
        var completions = _db.WorkoutCompletions.Where(c => c.UserId == userId);

        var totalWorkouts = await completions.CountAsync();
        var totalMinutes = await completions.SumAsync(c => c.DurationMinutes);
        var totalCalories = await completions.SumAsync(c => c.CaloriesBurned);

        // Current streak
        var streak = await CalculateStreakAsync(userId);

        // This week's stats
        var startOfWeek = DateTimeOffset.UtcNow.Date.AddDays(-(int)DateTimeOffset.UtcNow.DayOfWeek);
        var weeklyWorkouts = await completions.CountAsync(c => c.CompletedAt >= startOfWeek);
        var weeklyMinutes = await completions.Where(c => c.CompletedAt >= startOfWeek).SumAsync(c => c.DurationMinutes);
        var weeklyCalories = await completions.Where(c => c.CompletedAt >= startOfWeek).SumAsync(c => c.CaloriesBurned);

        // Average per week (last 12 weeks)
        var twelveWeeksAgo = DateTimeOffset.UtcNow.AddDays(-84);
        var recentCount = await completions.CountAsync(c => c.CompletedAt >= twelveWeeksAgo);
        var avgPerWeek = Math.Round((double)recentCount / 12, 1);

        return new
        {
            totalWorkouts,
            totalMinutes,
            totalCalories,
            currentStreak = streak,
            weeklyWorkouts,
            weeklyMinutes,
            weeklyCalories,
            avgPerWeek
        };
    }

    public async Task<List<object>> GetCalendarAsync(Guid userId, int year, int month)
    {
        var startDate = new DateTimeOffset(year, month, 1, 0, 0, 0, TimeSpan.Zero);
        var endDate = startDate.AddMonths(1);

        var completions = await _db.WorkoutCompletions
            .Where(c => c.UserId == userId && c.CompletedAt >= startDate && c.CompletedAt < endDate)
            .GroupBy(c => c.CompletedAt.Date)
            .Select(g => new { date = g.Key, count = g.Count(), minutes = g.Sum(c => c.DurationMinutes) })
            .ToListAsync();

        return completions.Cast<object>().ToList();
    }

    private async Task<int> CalculateStreakAsync(Guid userId)
    {
        var completionDates = await _db.WorkoutCompletions
            .Where(c => c.UserId == userId)
            .Select(c => c.CompletedAt.Date)
            .Distinct()
            .OrderByDescending(d => d)
            .Take(365)
            .ToListAsync();

        if (completionDates.Count == 0) return 0;

        var streak = 0;
        var currentDate = DateOnly.FromDateTime(DateTime.UtcNow);

        // If today has no completion, start from yesterday
        if (!completionDates.Contains(currentDate.ToDateTime(TimeOnly.MinValue)))
        {
            currentDate = currentDate.AddDays(-1);
            if (!completionDates.Contains(currentDate.ToDateTime(TimeOnly.MinValue)))
                return 0;
        }

        foreach (var date in completionDates)
        {
            if (DateOnly.FromDateTime(date) == currentDate)
            {
                streak++;
                currentDate = currentDate.AddDays(-1);
            }
            else break;
        }

        return streak;
    }
}
