namespace FitForge.Api.Data.Entities;

public class ProgramWeek
{
    public Guid Id { get; set; }
    public Guid ProgramId { get; set; }
    public int WeekNumber { get; set; }
    public string? Title { get; set; }
    public string? Description { get; set; }

    // Navigation properties
    public Program Program { get; set; } = null!;
    public ICollection<ProgramWorkout> ProgramWorkouts { get; set; } = new List<ProgramWorkout>();
}
