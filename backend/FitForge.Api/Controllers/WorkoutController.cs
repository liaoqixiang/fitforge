using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using FitForge.Api.Middleware;
using FitForge.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WorkoutsController : ControllerBase
{
    private readonly WorkoutService _workoutService;
    private readonly VideoStorageService _videoService;
    private readonly AppDbContext _db;

    public WorkoutsController(WorkoutService workoutService, VideoStorageService videoService, AppDbContext db)
    {
        _workoutService = workoutService;
        _videoService = videoService;
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetWorkouts(
        [FromQuery] WorkoutCategory? category,
        [FromQuery] DifficultyLevel? difficulty,
        [FromQuery] int? minDuration,
        [FromQuery] int? maxDuration,
        [FromQuery] string? equipment,
        [FromQuery] Guid? trainer,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20)
    {
        var (items, total) = await _workoutService.GetWorkoutsAsync(
            category, difficulty, minDuration, maxDuration, equipment, trainer, search, page, limit);

        return Ok(new
        {
            items = items.Select(MapWorkoutSummary),
            total,
            page,
            limit,
            totalPages = (int)Math.Ceiling((double)total / limit)
        });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetWorkout(Guid id)
    {
        var workout = await _workoutService.GetByIdAsync(id);
        if (workout == null) return NotFound();

        await _workoutService.IncrementViewCountAsync(id);

        return Ok(MapWorkoutDetail(workout));
    }

    [HttpGet("{id:guid}/video-url")]
    [Authorize]
    public async Task<IActionResult> GetVideoUrl(Guid id)
    {
        var workout = await _db.Workouts.FindAsync(id);
        if (workout == null) return NotFound();

        if (string.IsNullOrEmpty(workout.VideoUrl))
            return NotFound(new { error = "No video available" });

        var blobPath = _videoService.GetVideoBlobPath(workout.TrainerId, workout.Id);
        try
        {
            var url = await _videoService.GenerateReadUrlAsync("workout-videos", blobPath);
            return Ok(new { url });
        }
        catch (FileNotFoundException)
        {
            return NotFound(new { error = "Video file not found" });
        }
    }

    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured()
    {
        var workouts = await _workoutService.GetFeaturedAsync();
        return Ok(workouts.Select(MapWorkoutSummary));
    }

    [HttpGet("{id:guid}/reviews")]
    public async Task<IActionResult> GetReviews(Guid id, [FromQuery] int page = 1, [FromQuery] int limit = 20)
    {
        var reviews = await _db.WorkoutReviews
            .Include(r => r.User)
            .Where(r => r.WorkoutId == id)
            .OrderByDescending(r => r.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .Select(r => new
            {
                r.Id,
                r.Rating,
                r.Comment,
                r.CreatedAt,
                User = new { r.User.Id, r.User.Name, r.User.AvatarUrl }
            })
            .ToListAsync();

        return Ok(reviews);
    }

    public record CreateReviewRequest(int Rating, string? Comment);

    [HttpPost("{id:guid}/reviews")]
    [Authorize]
    public async Task<IActionResult> CreateReview(Guid id, [FromBody] CreateReviewRequest request)
    {
        var userId = User.GetUserId();

        if (request.Rating < 1 || request.Rating > 5)
            return BadRequest(new { error = "Rating must be between 1 and 5" });

        var exists = await _db.WorkoutReviews.AnyAsync(r => r.UserId == userId && r.WorkoutId == id);
        if (exists) return Conflict(new { error = "You have already reviewed this workout" });

        var review = new WorkoutReview
        {
            UserId = userId,
            WorkoutId = id,
            Rating = request.Rating,
            Comment = request.Comment
        };
        _db.WorkoutReviews.Add(review);
        await _db.SaveChangesAsync();

        await _workoutService.UpdateAverageRatingAsync(id);

        return Created($"/api/workouts/{id}/reviews", new { review.Id, review.Rating, review.Comment, review.CreatedAt });
    }

    private static object MapWorkoutSummary(Workout w) => new
    {
        w.Id,
        w.Title,
        w.ThumbnailUrl,
        w.DurationMinutes,
        Category = w.Category.ToString(),
        Difficulty = w.Difficulty.ToString(),
        w.CalorieEstimate,
        w.IsPremium,
        w.ViewCount,
        w.AverageRating,
        Trainer = new { w.Trainer.Id, w.Trainer.DisplayName, w.Trainer.ProfileImageUrl }
    };

    private static object MapWorkoutDetail(Workout w) => new
    {
        w.Id,
        w.Title,
        w.Description,
        w.ThumbnailUrl,
        w.DurationMinutes,
        Category = w.Category.ToString(),
        Difficulty = w.Difficulty.ToString(),
        w.Equipment,
        w.Tags,
        w.CalorieEstimate,
        w.IsPremium,
        w.ViewCount,
        w.AverageRating,
        w.CreatedAt,
        Trainer = new { w.Trainer.Id, w.Trainer.DisplayName, w.Trainer.ProfileImageUrl, w.Trainer.Bio }
    };
}
