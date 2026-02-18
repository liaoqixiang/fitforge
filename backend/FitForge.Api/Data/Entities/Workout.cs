namespace FitForge.Api.Data.Entities;

public class Workout
{
    public Guid Id { get; set; }
    public Guid TrainerId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ThumbnailUrl { get; set; }
    public string? VideoUrl { get; set; }
    public int DurationMinutes { get; set; }
    public WorkoutCategory Category { get; set; }
    public DifficultyLevel Difficulty { get; set; }
    public string[] Equipment { get; set; } = [];
    public string[] Tags { get; set; } = [];
    public int CalorieEstimate { get; set; }
    public bool IsPremium { get; set; }
    public bool IsPublished { get; set; }
    public int ViewCount { get; set; }
    public decimal AverageRating { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public TrainerProfile Trainer { get; set; } = null!;
    public ICollection<WorkoutCompletion> Completions { get; set; } = new List<WorkoutCompletion>();
    public ICollection<UserFavorite> Favorites { get; set; } = new List<UserFavorite>();
    public ICollection<WorkoutReview> Reviews { get; set; } = new List<WorkoutReview>();
    public ICollection<ProgramWorkout> ProgramWorkouts { get; set; } = new List<ProgramWorkout>();
}
