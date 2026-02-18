using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using FitForge.Api.Middleware;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FavoritesController : ControllerBase
{
    private readonly AppDbContext _db;

    public FavoritesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetFavorites()
    {
        var userId = User.GetUserId();

        var favorites = await _db.UserFavorites
            .Include(f => f.Workout).ThenInclude(w => w!.Trainer).ThenInclude(t => t.User)
            .Include(f => f.Program).ThenInclude(p => p!.Trainer).ThenInclude(t => t.User)
            .Where(f => f.UserId == userId)
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync();

        return Ok(favorites.Select(f => new
        {
            f.Id,
            f.CreatedAt,
            Workout = f.Workout == null ? null : new
            {
                f.Workout.Id,
                f.Workout.Title,
                f.Workout.ThumbnailUrl,
                f.Workout.DurationMinutes,
                Category = f.Workout.Category.ToString(),
                Difficulty = f.Workout.Difficulty.ToString(),
                Trainer = new { f.Workout.Trainer.Id, f.Workout.Trainer.DisplayName }
            },
            Program = f.Program == null ? null : new
            {
                f.Program.Id,
                f.Program.Title,
                f.Program.ThumbnailUrl,
                f.Program.DurationWeeks,
                Category = f.Program.Category.ToString(),
                Difficulty = f.Program.Difficulty.ToString(),
                Trainer = new { f.Program.Trainer.Id, f.Program.Trainer.DisplayName }
            }
        }));
    }

    public record AddFavoriteRequest(Guid? WorkoutId, Guid? ProgramId);

    [HttpPost]
    public async Task<IActionResult> AddFavorite([FromBody] AddFavoriteRequest request)
    {
        var userId = User.GetUserId();

        if (request.WorkoutId == null && request.ProgramId == null)
            return BadRequest(new { error = "Must provide either workoutId or programId" });

        // Check for duplicates
        if (request.WorkoutId.HasValue)
        {
            var exists = await _db.UserFavorites.AnyAsync(f => f.UserId == userId && f.WorkoutId == request.WorkoutId);
            if (exists) return Conflict(new { error = "Already favorited" });
        }
        if (request.ProgramId.HasValue)
        {
            var exists = await _db.UserFavorites.AnyAsync(f => f.UserId == userId && f.ProgramId == request.ProgramId);
            if (exists) return Conflict(new { error = "Already favorited" });
        }

        var favorite = new UserFavorite
        {
            UserId = userId,
            WorkoutId = request.WorkoutId,
            ProgramId = request.ProgramId
        };
        _db.UserFavorites.Add(favorite);
        await _db.SaveChangesAsync();

        return Created($"/api/favorites", new { favorite.Id });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> RemoveFavorite(Guid id)
    {
        var userId = User.GetUserId();
        var favorite = await _db.UserFavorites.FirstOrDefaultAsync(f => f.Id == id && f.UserId == userId);
        if (favorite == null) return NotFound();

        _db.UserFavorites.Remove(favorite);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
