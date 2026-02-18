using FitForge.Api.Configuration;
using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using FitForge.Api.Middleware;
using FitForge.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace FitForge.Api.Controllers;

[ApiController]
[Route("api/trainer")]
[Authorize]
[TrainerRoleRequired]
public class TrainerDashboardController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly TrainerService _trainerService;
    private readonly VideoStorageService _videoService;
    private readonly BlobStorageOptions _blobOptions;

    public TrainerDashboardController(
        AppDbContext db,
        TrainerService trainerService,
        VideoStorageService videoService,
        IOptions<BlobStorageOptions> blobOptions)
    {
        _db = db;
        _trainerService = trainerService;
        _videoService = videoService;
        _blobOptions = blobOptions.Value;
    }

    public record CreateWorkoutRequest(
        string Title, string? Description, int DurationMinutes,
        WorkoutCategory Category, DifficultyLevel Difficulty,
        string[]? Equipment, string[]? Tags, int CalorieEstimate,
        bool IsPremium, bool IsPublished);

    [HttpPost("workouts")]
    public async Task<IActionResult> CreateWorkout([FromBody] CreateWorkoutRequest request)
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound(new { error = "Trainer profile not found" });

        var workout = new Workout
        {
            TrainerId = trainer.Id,
            Title = request.Title,
            Description = request.Description,
            DurationMinutes = request.DurationMinutes,
            Category = request.Category,
            Difficulty = request.Difficulty,
            Equipment = request.Equipment ?? [],
            Tags = request.Tags ?? [],
            CalorieEstimate = request.CalorieEstimate,
            IsPremium = request.IsPremium,
            IsPublished = request.IsPublished
        };

        _db.Workouts.Add(workout);
        await _db.SaveChangesAsync();

        return Created($"/api/workouts/{workout.Id}", new { workout.Id, workout.Title });
    }

    public record UpdateWorkoutRequest(
        string? Title, string? Description, int? DurationMinutes,
        WorkoutCategory? Category, DifficultyLevel? Difficulty,
        string[]? Equipment, string[]? Tags, int? CalorieEstimate,
        bool? IsPremium, bool? IsPublished);

    [HttpPut("workouts/{id:guid}")]
    public async Task<IActionResult> UpdateWorkout(Guid id, [FromBody] UpdateWorkoutRequest request)
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound();

        var workout = await _db.Workouts.FirstOrDefaultAsync(w => w.Id == id && w.TrainerId == trainer.Id);
        if (workout == null) return NotFound();

        if (request.Title != null) workout.Title = request.Title;
        if (request.Description != null) workout.Description = request.Description;
        if (request.DurationMinutes.HasValue) workout.DurationMinutes = request.DurationMinutes.Value;
        if (request.Category.HasValue) workout.Category = request.Category.Value;
        if (request.Difficulty.HasValue) workout.Difficulty = request.Difficulty.Value;
        if (request.Equipment != null) workout.Equipment = request.Equipment;
        if (request.Tags != null) workout.Tags = request.Tags;
        if (request.CalorieEstimate.HasValue) workout.CalorieEstimate = request.CalorieEstimate.Value;
        if (request.IsPremium.HasValue) workout.IsPremium = request.IsPremium.Value;
        if (request.IsPublished.HasValue) workout.IsPublished = request.IsPublished.Value;
        workout.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(new { workout.Id, workout.Title });
    }

    [HttpDelete("workouts/{id:guid}")]
    public async Task<IActionResult> DeleteWorkout(Guid id)
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound();

        var workout = await _db.Workouts.FirstOrDefaultAsync(w => w.Id == id && w.TrainerId == trainer.Id);
        if (workout == null) return NotFound();

        // Delete video from blob storage
        if (!string.IsNullOrEmpty(workout.VideoUrl))
        {
            var blobPath = _videoService.GetVideoBlobPath(trainer.Id, workout.Id);
            await _videoService.DeleteBlobAsync(_blobOptions.VideoContainer, blobPath);
        }

        _db.Workouts.Remove(workout);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("workouts/{id:guid}/upload")]
    public async Task<IActionResult> GetUploadUrl(Guid id)
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound();

        var workout = await _db.Workouts.FirstOrDefaultAsync(w => w.Id == id && w.TrainerId == trainer.Id);
        if (workout == null) return NotFound();

        var blobPath = _videoService.GetVideoBlobPath(trainer.Id, workout.Id);
        var uploadUrl = await _videoService.GenerateUploadUrlAsync(_blobOptions.VideoContainer, blobPath);

        workout.VideoUrl = blobPath;
        workout.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new { uploadUrl, blobPath });
    }

    public record CreateProgramRequest(
        string Title, string? Description, int DurationWeeks,
        DifficultyLevel Difficulty, WorkoutCategory Category,
        bool IsPremium, bool IsPublished,
        List<CreateProgramWeekRequest>? Weeks);

    public record CreateProgramWeekRequest(
        int WeekNumber, string? Title, string? Description,
        List<CreateProgramWorkoutRequest>? Workouts);

    public record CreateProgramWorkoutRequest(Guid WorkoutId, int DayOfWeek, int OrderInDay, bool IsRestDay);

    [HttpPost("programs")]
    public async Task<IActionResult> CreateProgram([FromBody] CreateProgramRequest request)
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound();

        var program = new Data.Entities.Program
        {
            TrainerId = trainer.Id,
            Title = request.Title,
            Description = request.Description,
            DurationWeeks = request.DurationWeeks,
            Difficulty = request.Difficulty,
            Category = request.Category,
            IsPremium = request.IsPremium,
            IsPublished = request.IsPublished
        };

        if (request.Weeks != null)
        {
            foreach (var weekReq in request.Weeks)
            {
                var week = new ProgramWeek
                {
                    WeekNumber = weekReq.WeekNumber,
                    Title = weekReq.Title,
                    Description = weekReq.Description
                };

                if (weekReq.Workouts != null)
                {
                    foreach (var pwReq in weekReq.Workouts)
                    {
                        week.ProgramWorkouts.Add(new ProgramWorkout
                        {
                            WorkoutId = pwReq.WorkoutId,
                            DayOfWeek = pwReq.DayOfWeek,
                            OrderInDay = pwReq.OrderInDay,
                            IsRestDay = pwReq.IsRestDay
                        });
                    }
                }

                program.Weeks.Add(week);
            }
        }

        _db.Programs.Add(program);
        await _db.SaveChangesAsync();

        return Created($"/api/programs/{program.Id}", new { program.Id, program.Title });
    }

    [HttpPut("programs/{id:guid}")]
    public async Task<IActionResult> UpdateProgram(Guid id, [FromBody] CreateProgramRequest request)
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound();

        var program = await _db.Programs
            .Include(p => p.Weeks).ThenInclude(w => w.ProgramWorkouts)
            .FirstOrDefaultAsync(p => p.Id == id && p.TrainerId == trainer.Id);
        if (program == null) return NotFound();

        program.Title = request.Title;
        program.Description = request.Description;
        program.DurationWeeks = request.DurationWeeks;
        program.Difficulty = request.Difficulty;
        program.Category = request.Category;
        program.IsPremium = request.IsPremium;
        program.IsPublished = request.IsPublished;
        program.UpdatedAt = DateTime.UtcNow;

        // Replace weeks if provided
        if (request.Weeks != null)
        {
            _db.ProgramWeeks.RemoveRange(program.Weeks);

            foreach (var weekReq in request.Weeks)
            {
                var week = new ProgramWeek
                {
                    ProgramId = program.Id,
                    WeekNumber = weekReq.WeekNumber,
                    Title = weekReq.Title,
                    Description = weekReq.Description
                };

                if (weekReq.Workouts != null)
                {
                    foreach (var pwReq in weekReq.Workouts)
                    {
                        week.ProgramWorkouts.Add(new ProgramWorkout
                        {
                            WorkoutId = pwReq.WorkoutId,
                            DayOfWeek = pwReq.DayOfWeek,
                            OrderInDay = pwReq.OrderInDay,
                            IsRestDay = pwReq.IsRestDay
                        });
                    }
                }

                _db.ProgramWeeks.Add(week);
            }
        }

        await _db.SaveChangesAsync();
        return Ok(new { program.Id, program.Title });
    }

    [HttpDelete("programs/{id:guid}")]
    public async Task<IActionResult> DeleteProgram(Guid id)
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound();

        var program = await _db.Programs.FirstOrDefaultAsync(p => p.Id == id && p.TrainerId == trainer.Id);
        if (program == null) return NotFound();

        _db.Programs.Remove(program);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    public record UpdateTrainerProfileRequest(
        string? DisplayName, string? Bio, string[]? Specialties,
        string? CertificationDetails, string? InstagramUrl,
        string? YoutubeUrl, string? WebsiteUrl);

    [HttpPut("profile")]
    public async Task<IActionResult> UpdateTrainerProfile([FromBody] UpdateTrainerProfileRequest request)
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound(new { error = "Trainer profile not found" });

        if (request.DisplayName != null) trainer.DisplayName = request.DisplayName;
        if (request.Bio != null) trainer.Bio = request.Bio;
        if (request.Specialties != null) trainer.Specialties = request.Specialties;
        if (request.CertificationDetails != null) trainer.CertificationDetails = request.CertificationDetails;
        if (request.InstagramUrl != null) trainer.InstagramUrl = request.InstagramUrl;
        if (request.YoutubeUrl != null) trainer.YoutubeUrl = request.YoutubeUrl;
        if (request.WebsiteUrl != null) trainer.WebsiteUrl = request.WebsiteUrl;
        trainer.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(new { trainer.Id, trainer.DisplayName });
    }

    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics()
    {
        var userId = User.GetUserId();
        var trainer = await _trainerService.GetByUserIdAsync(userId);
        if (trainer == null) return NotFound();

        var analytics = await _trainerService.GetAnalyticsAsync(trainer.Id);
        return Ok(analytics);
    }
}
