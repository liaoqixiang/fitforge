namespace FitForge.Api.Data.Entities;

public enum UserRole
{
    User,
    Trainer,
    Admin
}

public enum SubscriptionTier
{
    Free,
    Premium,
    TrainerPro
}

public enum SubscriptionStatus
{
    Active,
    Cancelled,
    Expired,
    PastDue,
    Trialing
}

public enum WorkoutCategory
{
    Strength,
    Cardio,
    Yoga,
    HIIT,
    Flexibility,
    Pilates,
    Boxing,
    Dance
}

public enum DifficultyLevel
{
    Beginner,
    Intermediate,
    Advanced
}
