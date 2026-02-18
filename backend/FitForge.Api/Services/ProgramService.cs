using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Services;

public class ProgramService
{
    private readonly AppDbContext _db;

    public ProgramService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<(List<Data.Entities.Program> Items, int Total)> GetProgramsAsync(
        WorkoutCategory? category = null,
        DifficultyLevel? difficulty = null,
        string? search = null,
        int page = 1,
        int limit = 20)
    {
        var query = _db.Programs
            .Include(p => p.Trainer).ThenInclude(t => t.User)
            .Where(p => p.IsPublished);

        if (category.HasValue)
            query = query.Where(p => p.Category == category.Value);
        if (difficulty.HasValue)
            query = query.Where(p => p.Difficulty == difficulty.Value);
        if (!string.IsNullOrEmpty(search))
            query = query.Where(p => EF.Functions.ILike(p.Title, $"%{search}%") ||
                                     (p.Description != null && EF.Functions.ILike(p.Description, $"%{search}%")));

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(p => p.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync();

        return (items, total);
    }

    public async Task<Data.Entities.Program?> GetByIdWithDetailsAsync(Guid id)
    {
        return await _db.Programs
            .Include(p => p.Trainer).ThenInclude(t => t.User)
            .Include(p => p.Weeks.OrderBy(w => w.WeekNumber))
                .ThenInclude(w => w.ProgramWorkouts.OrderBy(pw => pw.DayOfWeek).ThenBy(pw => pw.OrderInDay))
                    .ThenInclude(pw => pw.Workout)
            .FirstOrDefaultAsync(p => p.Id == id);
    }
}
