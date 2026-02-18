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
public class TrainersController : ControllerBase
{
    private readonly TrainerService _trainerService;
    private readonly WorkoutService _workoutService;
    private readonly AppDbContext _db;

    public TrainersController(TrainerService trainerService, WorkoutService workoutService, AppDbContext db)
    {
        _trainerService = trainerService;
        _workoutService = workoutService;
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetTrainers([FromQuery] int page = 1, [FromQuery] int limit = 20)
    {
        var trainers = await _trainerService.GetTrainersAsync(page, limit);
        return Ok(trainers.Select(t => new
        {
            t.Id,
            t.DisplayName,
            t.Bio,
            t.Specialties,
            t.ProfileImageUrl,
            t.IsVerified,
            t.FollowerCount
        }));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetTrainer(Guid id)
    {
        var trainer = await _trainerService.GetByIdAsync(id);
        if (trainer == null) return NotFound();

        var workouts = await _db.Workouts
            .Where(w => w.TrainerId == id && w.IsPublished)
            .OrderByDescending(w => w.CreatedAt)
            .Take(20)
            .Select(w => new
            {
                w.Id,
                w.Title,
                w.ThumbnailUrl,
                w.DurationMinutes,
                Category = w.Category.ToString(),
                Difficulty = w.Difficulty.ToString(),
                w.AverageRating,
                w.ViewCount
            })
            .ToListAsync();

        var isFollowing = false;
        if (User.Identity?.IsAuthenticated == true)
        {
            var userId = User.GetUserId();
            isFollowing = await _db.TrainerFollows.AnyAsync(f => f.UserId == userId && f.TrainerId == id);
        }

        return Ok(new
        {
            trainer.Id,
            trainer.DisplayName,
            trainer.Bio,
            trainer.Specialties,
            trainer.ProfileImageUrl,
            trainer.BannerImageUrl,
            trainer.CertificationDetails,
            trainer.InstagramUrl,
            trainer.YoutubeUrl,
            trainer.WebsiteUrl,
            trainer.IsVerified,
            trainer.FollowerCount,
            IsFollowing = isFollowing,
            Workouts = workouts
        });
    }

    [HttpPost("{id:guid}/follow")]
    [Authorize]
    public async Task<IActionResult> Follow(Guid id)
    {
        var userId = User.GetUserId();
        var result = await _trainerService.FollowAsync(userId, id);
        if (!result) return Conflict(new { error = "Already following" });
        return Ok(new { followed = true });
    }

    [HttpDelete("{id:guid}/follow")]
    [Authorize]
    public async Task<IActionResult> Unfollow(Guid id)
    {
        var userId = User.GetUserId();
        var result = await _trainerService.UnfollowAsync(userId, id);
        if (!result) return NotFound(new { error = "Not following" });
        return Ok(new { unfollowed = true });
    }
}
