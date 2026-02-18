namespace FitForge.Api.Data.Entities;

public class TrainerFollow
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid TrainerId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User User { get; set; } = null!;
    public TrainerProfile Trainer { get; set; } = null!;
}
