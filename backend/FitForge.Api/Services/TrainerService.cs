using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Services;

public class TrainerService
{
    private readonly AppDbContext _db;

    public TrainerService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<TrainerProfile>> GetTrainersAsync(int page = 1, int limit = 20)
    {
        return await _db.TrainerProfiles
            .Include(t => t.User)
            .OrderByDescending(t => t.FollowerCount)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync();
    }

    public async Task<TrainerProfile?> GetByIdAsync(Guid id)
    {
        return await _db.TrainerProfiles
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task<TrainerProfile?> GetByUserIdAsync(Guid userId)
    {
        return await _db.TrainerProfiles
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.UserId == userId);
    }

    public async Task<bool> FollowAsync(Guid userId, Guid trainerId)
    {
        var exists = await _db.TrainerFollows.AnyAsync(f => f.UserId == userId && f.TrainerId == trainerId);
        if (exists) return false;

        _db.TrainerFollows.Add(new TrainerFollow { UserId = userId, TrainerId = trainerId });
        await _db.TrainerProfiles.Where(t => t.Id == trainerId)
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.FollowerCount, t => t.FollowerCount + 1));
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> UnfollowAsync(Guid userId, Guid trainerId)
    {
        var follow = await _db.TrainerFollows.FirstOrDefaultAsync(f => f.UserId == userId && f.TrainerId == trainerId);
        if (follow == null) return false;

        _db.TrainerFollows.Remove(follow);
        await _db.TrainerProfiles.Where(t => t.Id == trainerId)
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.FollowerCount, t => t.FollowerCount - 1));
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<object> GetAnalyticsAsync(Guid trainerId)
    {
        var profile = await _db.TrainerProfiles.FindAsync(trainerId);
        if (profile == null) throw new InvalidOperationException("Trainer not found");

        var totalWorkouts = await _db.Workouts.CountAsync(w => w.TrainerId == trainerId);
        var totalViews = await _db.Workouts.Where(w => w.TrainerId == trainerId).SumAsync(w => w.ViewCount);
        var avgRating = await _db.Workouts.Where(w => w.TrainerId == trainerId && w.AverageRating > 0)
            .AverageAsync(w => (decimal?)w.AverageRating) ?? 0;
        var totalCompletions = await _db.WorkoutCompletions
            .CountAsync(c => _db.Workouts.Where(w => w.TrainerId == trainerId).Select(w => w.Id).Contains(c.WorkoutId));

        var popularWorkouts = await _db.Workouts
            .Where(w => w.TrainerId == trainerId && w.IsPublished)
            .OrderByDescending(w => w.ViewCount)
            .Take(5)
            .Select(w => new { w.Id, w.Title, w.ViewCount, w.AverageRating })
            .ToListAsync();

        return new
        {
            followers = profile.FollowerCount,
            totalWorkouts,
            totalViews,
            avgRating,
            totalCompletions,
            popularWorkouts
        };
    }
}
