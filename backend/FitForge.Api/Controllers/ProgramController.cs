using FitForge.Api.Data.Entities;
using FitForge.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace FitForge.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProgramsController : ControllerBase
{
    private readonly ProgramService _programService;

    public ProgramsController(ProgramService programService)
    {
        _programService = programService;
    }

    [HttpGet]
    public async Task<IActionResult> GetPrograms(
        [FromQuery] WorkoutCategory? category,
        [FromQuery] DifficultyLevel? difficulty,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20)
    {
        var (items, total) = await _programService.GetProgramsAsync(category, difficulty, search, page, limit);

        return Ok(new
        {
            items = items.Select(MapProgramSummary),
            total,
            page,
            limit,
            totalPages = (int)Math.Ceiling((double)total / limit)
        });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetProgram(Guid id)
    {
        var program = await _programService.GetByIdWithDetailsAsync(id);
        if (program == null) return NotFound();

        return Ok(new
        {
            program.Id,
            program.Title,
            program.Description,
            program.ThumbnailUrl,
            program.DurationWeeks,
            Category = program.Category.ToString(),
            Difficulty = program.Difficulty.ToString(),
            program.IsPremium,
            program.CreatedAt,
            Trainer = new { program.Trainer.Id, program.Trainer.DisplayName, program.Trainer.ProfileImageUrl },
            Weeks = program.Weeks.Select(w => new
            {
                w.Id,
                w.WeekNumber,
                w.Title,
                w.Description,
                Workouts = w.ProgramWorkouts.Select(pw => new
                {
                    pw.Id,
                    pw.DayOfWeek,
                    pw.OrderInDay,
                    pw.IsRestDay,
                    Workout = pw.Workout == null ? null : new
                    {
                        pw.Workout.Id,
                        pw.Workout.Title,
                        pw.Workout.ThumbnailUrl,
                        pw.Workout.DurationMinutes,
                        Category = pw.Workout.Category.ToString(),
                        Difficulty = pw.Workout.Difficulty.ToString()
                    }
                })
            })
        });
    }

    private static object MapProgramSummary(Data.Entities.Program p) => new
    {
        p.Id,
        p.Title,
        p.Description,
        p.ThumbnailUrl,
        p.DurationWeeks,
        Category = p.Category.ToString(),
        Difficulty = p.Difficulty.ToString(),
        p.IsPremium,
        Trainer = new { p.Trainer.Id, p.Trainer.DisplayName, p.Trainer.ProfileImageUrl }
    };
}
