namespace FitForge.Api.Data.Entities;

public class WorkoutCompletion
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid WorkoutId { get; set; }
    public DateTimeOffset CompletedAt { get; set; } = DateTimeOffset.UtcNow;
    public int DurationMinutes { get; set; }
    public int CaloriesBurned { get; set; }
    public int? Rating { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
    public Workout Workout { get; set; } = null!;
}
