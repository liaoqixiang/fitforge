using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Services;

public class WorkoutService
{
    private readonly AppDbContext _db;

    public WorkoutService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<(List<Workout> Items, int Total)> GetWorkoutsAsync(
        WorkoutCategory? category = null,
        DifficultyLevel? difficulty = null,
        int? minDuration = null,
        int? maxDuration = null,
        string? equipment = null,
        Guid? trainerId = null,
        string? search = null,
        int page = 1,
        int limit = 20)
    {
        var query = _db.Workouts
            .Include(w => w.Trainer).ThenInclude(t => t.User)
            .Where(w => w.IsPublished);

        if (category.HasValue)
            query = query.Where(w => w.Category == category.Value);
        if (difficulty.HasValue)
            query = query.Where(w => w.Difficulty == difficulty.Value);
        if (minDuration.HasValue)
            query = query.Where(w => w.DurationMinutes >= minDuration.Value);
        if (maxDuration.HasValue)
            query = query.Where(w => w.DurationMinutes <= maxDuration.Value);
        if (!string.IsNullOrEmpty(equipment))
            query = query.Where(w => w.Equipment.Contains(equipment));
        if (trainerId.HasValue)
            query = query.Where(w => w.TrainerId == trainerId.Value);
        if (!string.IsNullOrEmpty(search))
            query = query.Where(w => EF.Functions.ILike(w.Title, $"%{search}%") ||
                                     (w.Description != null && EF.Functions.ILike(w.Description, $"%{search}%")));

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(w => w.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync();

        return (items, total);
    }

    public async Task<Workout?> GetByIdAsync(Guid id)
    {
        return await _db.Workouts
            .Include(w => w.Trainer).ThenInclude(t => t.User)
            .FirstOrDefaultAsync(w => w.Id == id);
    }

    public async Task<List<Workout>> GetFeaturedAsync(int count = 12)
    {
        return await _db.Workouts
            .Include(w => w.Trainer).ThenInclude(t => t.User)
            .Where(w => w.IsPublished)
            .OrderByDescending(w => w.ViewCount)
            .ThenByDescending(w => w.AverageRating)
            .Take(count)
            .ToListAsync();
    }

    public async Task IncrementViewCountAsync(Guid workoutId)
    {
        await _db.Workouts
            .Where(w => w.Id == workoutId)
            .ExecuteUpdateAsync(s => s.SetProperty(w => w.ViewCount, w => w.ViewCount + 1));
    }

    public async Task UpdateAverageRatingAsync(Guid workoutId)
    {
        var avg = await _db.WorkoutReviews
            .Where(r => r.WorkoutId == workoutId)
            .AverageAsync(r => (decimal?)r.Rating) ?? 0;

        await _db.Workouts
            .Where(w => w.Id == workoutId)
            .ExecuteUpdateAsync(s => s.SetProperty(w => w.AverageRating, avg));
    }
}
