namespace FitForge.Api.Data.Entities;

public class Program
{
    public Guid Id { get; set; }
    public Guid TrainerId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ThumbnailUrl { get; set; }
    public int DurationWeeks { get; set; }
    public DifficultyLevel Difficulty { get; set; }
    public WorkoutCategory Category { get; set; }
    public bool IsPremium { get; set; }
    public bool IsPublished { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public TrainerProfile Trainer { get; set; } = null!;
    public ICollection<ProgramWeek> Weeks { get; set; } = new List<ProgramWeek>();
    public ICollection<UserFavorite> Favorites { get; set; } = new List<UserFavorite>();
}
