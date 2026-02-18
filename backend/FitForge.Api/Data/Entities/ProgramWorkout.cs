namespace FitForge.Api.Data.Entities;

public class ProgramWorkout
{
    public Guid Id { get; set; }
    public Guid ProgramWeekId { get; set; }
    public Guid WorkoutId { get; set; }
    public int DayOfWeek { get; set; }
    public int OrderInDay { get; set; }
    public bool IsRestDay { get; set; }

    // Navigation properties
    public ProgramWeek ProgramWeek { get; set; } = null!;
    public Workout Workout { get; set; } = null!;
}
