using FitForge.Api.Middleware;
using FitForge.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FitForge.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProgressController : ControllerBase
{
    private readonly ProgressService _progressService;

    public ProgressController(ProgressService progressService)
    {
        _progressService = progressService;
    }

    public record CompleteWorkoutRequest(Guid WorkoutId, int DurationMinutes, int CaloriesBurned, int? Rating, string? Notes);

    [HttpPost("complete")]
    public async Task<IActionResult> CompleteWorkout([FromBody] CompleteWorkoutRequest request)
    {
        var userId = User.GetUserId();
        var completion = await _progressService.CompleteWorkoutAsync(
            userId, request.WorkoutId, request.DurationMinutes, request.CaloriesBurned, request.Rating, request.Notes);

        return Created($"/api/progress/history", new
        {
            completion.Id,
            completion.WorkoutId,
            completion.CompletedAt,
            completion.DurationMinutes,
            completion.CaloriesBurned,
            completion.Rating
        });
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetHistory([FromQuery] int page = 1, [FromQuery] int limit = 20)
    {
        var userId = User.GetUserId();
        var history = await _progressService.GetHistoryAsync(userId, page, limit);

        return Ok(history.Select(c => new
        {
            c.Id,
            c.CompletedAt,
            c.DurationMinutes,
            c.CaloriesBurned,
            c.Rating,
            c.Notes,
            Workout = new
            {
                c.Workout.Id,
                c.Workout.Title,
                c.Workout.ThumbnailUrl,
                Category = c.Workout.Category.ToString(),
                Difficulty = c.Workout.Difficulty.ToString(),
                Trainer = new { c.Workout.Trainer.Id, c.Workout.Trainer.DisplayName }
            }
        }));
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var userId = User.GetUserId();
        var stats = await _progressService.GetStatsAsync(userId);
        return Ok(stats);
    }

    [HttpGet("calendar")]
    public async Task<IActionResult> GetCalendar([FromQuery] int? year, [FromQuery] int? month)
    {
        var userId = User.GetUserId();
        var y = year ?? DateTime.UtcNow.Year;
        var m = month ?? DateTime.UtcNow.Month;
        var calendar = await _progressService.GetCalendarAsync(userId, y, m);
        return Ok(calendar);
    }
}
