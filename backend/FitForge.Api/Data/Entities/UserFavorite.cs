namespace FitForge.Api.Data.Entities;

public class UserFavorite
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid? WorkoutId { get; set; }
    public Guid? ProgramId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User User { get; set; } = null!;
    public Workout? Workout { get; set; }
    public Program? Program { get; set; }
}
