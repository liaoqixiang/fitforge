namespace FitForge.Api.Data.Entities;

public class TrainerProfile
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public string[] Specialties { get; set; } = [];
    public string? ProfileImageUrl { get; set; }
    public string? BannerImageUrl { get; set; }
    public string? CertificationDetails { get; set; }
    public string? InstagramUrl { get; set; }
    public string? YoutubeUrl { get; set; }
    public string? WebsiteUrl { get; set; }
    public bool IsVerified { get; set; }
    public int FollowerCount { get; set; }
    public string? StripeConnectAccountId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User User { get; set; } = null!;
    public ICollection<Workout> Workouts { get; set; } = new List<Workout>();
    public ICollection<Program> Programs { get; set; } = new List<Program>();
    public ICollection<TrainerFollow> Followers { get; set; } = new List<TrainerFollow>();
}
