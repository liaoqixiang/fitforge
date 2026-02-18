namespace FitForge.Api.Data.Entities;

public class User
{
    public Guid Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public string AuthProvider { get; set; } = string.Empty;
    public string AuthProviderAccountId { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.User;
    public string? StripeCustomerId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public Subscription? Subscription { get; set; }
    public TrainerProfile? TrainerProfile { get; set; }
    public ICollection<WorkoutCompletion> WorkoutCompletions { get; set; } = new List<WorkoutCompletion>();
    public ICollection<UserFavorite> Favorites { get; set; } = new List<UserFavorite>();
    public ICollection<TrainerFollow> Following { get; set; } = new List<TrainerFollow>();
    public ICollection<WorkoutReview> Reviews { get; set; } = new List<WorkoutReview>();
}
