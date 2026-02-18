using FitForge.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace FitForge.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<TrainerProfile> TrainerProfiles => Set<TrainerProfile>();
    public DbSet<Workout> Workouts => Set<Workout>();
    public DbSet<Entities.Program> Programs => Set<Entities.Program>();
    public DbSet<ProgramWeek> ProgramWeeks => Set<ProgramWeek>();
    public DbSet<ProgramWorkout> ProgramWorkouts => Set<ProgramWorkout>();
    public DbSet<Subscription> Subscriptions => Set<Subscription>();
    public DbSet<WorkoutCompletion> WorkoutCompletions => Set<WorkoutCompletion>();
    public DbSet<UserFavorite> UserFavorites => Set<UserFavorite>();
    public DbSet<TrainerFollow> TrainerFollows => Set<TrainerFollow>();
    public DbSet<WorkoutReview> WorkoutReviews => Set<WorkoutReview>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        ConfigureUser(modelBuilder);
        ConfigureTrainerProfile(modelBuilder);
        ConfigureWorkout(modelBuilder);
        ConfigureProgram(modelBuilder);
        ConfigureProgramWeek(modelBuilder);
        ConfigureProgramWorkout(modelBuilder);
        ConfigureSubscription(modelBuilder);
        ConfigureWorkoutCompletion(modelBuilder);
        ConfigureUserFavorite(modelBuilder);
        ConfigureTrainerFollow(modelBuilder);
        ConfigureWorkoutReview(modelBuilder);
    }

    private static void ConfigureUser(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Email).HasColumnName("email").HasMaxLength(256).IsRequired();
            entity.Property(e => e.Name).HasColumnName("name").HasMaxLength(256).IsRequired();
            entity.Property(e => e.AvatarUrl).HasColumnName("avatar_url").HasMaxLength(512);
            entity.Property(e => e.AuthProvider).HasColumnName("auth_provider").HasMaxLength(64).IsRequired();
            entity.Property(e => e.AuthProviderAccountId).HasColumnName("auth_provider_account_id").HasMaxLength(256).IsRequired();
            entity.Property(e => e.Role).HasColumnName("role").HasConversion<string>().HasMaxLength(32);
            entity.Property(e => e.StripeCustomerId).HasColumnName("stripe_customer_id").HasMaxLength(256);
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

            entity.HasIndex(e => e.Email).IsUnique();
            entity.HasIndex(e => new { e.AuthProvider, e.AuthProviderAccountId }).IsUnique();
        });
    }

    private static void ConfigureTrainerProfile(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TrainerProfile>(entity =>
        {
            entity.ToTable("trainer_profiles");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.DisplayName).HasColumnName("display_name").HasMaxLength(256).IsRequired();
            entity.Property(e => e.Bio).HasColumnName("bio").HasColumnType("text");
            entity.Property(e => e.Specialties).HasColumnName("specialties").HasColumnType("text[]");
            entity.Property(e => e.ProfileImageUrl).HasColumnName("profile_image_url").HasMaxLength(512);
            entity.Property(e => e.BannerImageUrl).HasColumnName("banner_image_url").HasMaxLength(512);
            entity.Property(e => e.CertificationDetails).HasColumnName("certification_details").HasColumnType("text");
            entity.Property(e => e.InstagramUrl).HasColumnName("instagram_url").HasMaxLength(512);
            entity.Property(e => e.YoutubeUrl).HasColumnName("youtube_url").HasMaxLength(512);
            entity.Property(e => e.WebsiteUrl).HasColumnName("website_url").HasMaxLength(512);
            entity.Property(e => e.IsVerified).HasColumnName("is_verified");
            entity.Property(e => e.FollowerCount).HasColumnName("follower_count");
            entity.Property(e => e.StripeConnectAccountId).HasColumnName("stripe_connect_account_id").HasMaxLength(256);
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

            entity.HasOne(e => e.User)
                .WithOne(u => u.TrainerProfile)
                .HasForeignKey<TrainerProfile>(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => e.UserId).IsUnique();
        });
    }

    private static void ConfigureWorkout(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Workout>(entity =>
        {
            entity.ToTable("workouts");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.TrainerId).HasColumnName("trainer_id");
            entity.Property(e => e.Title).HasColumnName("title").HasMaxLength(256).IsRequired();
            entity.Property(e => e.Description).HasColumnName("description").HasColumnType("text");
            entity.Property(e => e.ThumbnailUrl).HasColumnName("thumbnail_url").HasMaxLength(512);
            entity.Property(e => e.VideoUrl).HasColumnName("video_url").HasMaxLength(1024);
            entity.Property(e => e.DurationMinutes).HasColumnName("duration_minutes");
            entity.Property(e => e.Category).HasColumnName("category").HasConversion<string>().HasMaxLength(32);
            entity.Property(e => e.Difficulty).HasColumnName("difficulty").HasConversion<string>().HasMaxLength(32);
            entity.Property(e => e.Equipment).HasColumnName("equipment").HasColumnType("text[]");
            entity.Property(e => e.Tags).HasColumnName("tags").HasColumnType("text[]");
            entity.Property(e => e.CalorieEstimate).HasColumnName("calorie_estimate");
            entity.Property(e => e.IsPremium).HasColumnName("is_premium");
            entity.Property(e => e.IsPublished).HasColumnName("is_published");
            entity.Property(e => e.ViewCount).HasColumnName("view_count");
            entity.Property(e => e.AverageRating).HasColumnName("average_rating").HasPrecision(3, 2);
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

            entity.HasOne(e => e.Trainer)
                .WithMany(t => t.Workouts)
                .HasForeignKey(e => e.TrainerId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => new { e.Category, e.Difficulty, e.IsPublished });
            entity.HasIndex(e => new { e.TrainerId, e.IsPublished });
            entity.HasIndex(e => e.IsPremium);
        });
    }

    private static void ConfigureProgram(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Entities.Program>(entity =>
        {
            entity.ToTable("programs");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.TrainerId).HasColumnName("trainer_id");
            entity.Property(e => e.Title).HasColumnName("title").HasMaxLength(256).IsRequired();
            entity.Property(e => e.Description).HasColumnName("description").HasColumnType("text");
            entity.Property(e => e.ThumbnailUrl).HasColumnName("thumbnail_url").HasMaxLength(512);
            entity.Property(e => e.DurationWeeks).HasColumnName("duration_weeks");
            entity.Property(e => e.Difficulty).HasColumnName("difficulty").HasConversion<string>().HasMaxLength(32);
            entity.Property(e => e.Category).HasColumnName("category").HasConversion<string>().HasMaxLength(32);
            entity.Property(e => e.IsPremium).HasColumnName("is_premium");
            entity.Property(e => e.IsPublished).HasColumnName("is_published");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

            entity.HasOne(e => e.Trainer)
                .WithMany(t => t.Programs)
                .HasForeignKey(e => e.TrainerId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureProgramWeek(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ProgramWeek>(entity =>
        {
            entity.ToTable("program_weeks");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.ProgramId).HasColumnName("program_id");
            entity.Property(e => e.WeekNumber).HasColumnName("week_number");
            entity.Property(e => e.Title).HasColumnName("title").HasMaxLength(256);
            entity.Property(e => e.Description).HasColumnName("description").HasColumnType("text");

            entity.HasOne(e => e.Program)
                .WithMany(p => p.Weeks)
                .HasForeignKey(e => e.ProgramId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => new { e.ProgramId, e.WeekNumber }).IsUnique();
        });
    }

    private static void ConfigureProgramWorkout(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ProgramWorkout>(entity =>
        {
            entity.ToTable("program_workouts");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.ProgramWeekId).HasColumnName("program_week_id");
            entity.Property(e => e.WorkoutId).HasColumnName("workout_id");
            entity.Property(e => e.DayOfWeek).HasColumnName("day_of_week");
            entity.Property(e => e.OrderInDay).HasColumnName("order_in_day");
            entity.Property(e => e.IsRestDay).HasColumnName("is_rest_day");

            entity.HasOne(e => e.ProgramWeek)
                .WithMany(w => w.ProgramWorkouts)
                .HasForeignKey(e => e.ProgramWeekId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Workout)
                .WithMany(w => w.ProgramWorkouts)
                .HasForeignKey(e => e.WorkoutId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureSubscription(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Subscription>(entity =>
        {
            entity.ToTable("subscriptions");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.Tier).HasColumnName("tier").HasConversion<string>().HasMaxLength(32);
            entity.Property(e => e.Status).HasColumnName("status").HasConversion<string>().HasMaxLength(32);
            entity.Property(e => e.StripeSubscriptionId).HasColumnName("stripe_subscription_id").HasMaxLength(256);
            entity.Property(e => e.CurrentPeriodStart).HasColumnName("current_period_start");
            entity.Property(e => e.CurrentPeriodEnd).HasColumnName("current_period_end");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");

            entity.HasOne(e => e.User)
                .WithOne(u => u.Subscription)
                .HasForeignKey<Subscription>(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => new { e.UserId, e.Status });
        });
    }

    private static void ConfigureWorkoutCompletion(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<WorkoutCompletion>(entity =>
        {
            entity.ToTable("workout_completions");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.WorkoutId).HasColumnName("workout_id");
            entity.Property(e => e.CompletedAt).HasColumnName("completed_at");
            entity.Property(e => e.DurationMinutes).HasColumnName("duration_minutes");
            entity.Property(e => e.CaloriesBurned).HasColumnName("calories_burned");
            entity.Property(e => e.Rating).HasColumnName("rating");
            entity.Property(e => e.Notes).HasColumnName("notes").HasColumnType("text");

            entity.HasOne(e => e.User)
                .WithMany(u => u.WorkoutCompletions)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Workout)
                .WithMany(w => w.Completions)
                .HasForeignKey(e => e.WorkoutId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => new { e.UserId, e.CompletedAt });
            entity.HasIndex(e => new { e.UserId, e.WorkoutId });
        });
    }

    private static void ConfigureUserFavorite(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<UserFavorite>(entity =>
        {
            entity.ToTable("user_favorites");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.WorkoutId).HasColumnName("workout_id");
            entity.Property(e => e.ProgramId).HasColumnName("program_id");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");

            entity.HasOne(e => e.User)
                .WithMany(u => u.Favorites)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Workout)
                .WithMany(w => w.Favorites)
                .HasForeignKey(e => e.WorkoutId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(e => e.Program)
                .WithMany(p => p.Favorites)
                .HasForeignKey(e => e.ProgramId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(e => new { e.UserId, e.WorkoutId }).IsUnique().HasFilter("workout_id IS NOT NULL");
            entity.HasIndex(e => new { e.UserId, e.ProgramId }).IsUnique().HasFilter("program_id IS NOT NULL");
        });
    }

    private static void ConfigureTrainerFollow(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TrainerFollow>(entity =>
        {
            entity.ToTable("trainer_follows");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.TrainerId).HasColumnName("trainer_id");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");

            entity.HasOne(e => e.User)
                .WithMany(u => u.Following)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Trainer)
                .WithMany(t => t.Followers)
                .HasForeignKey(e => e.TrainerId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => new { e.UserId, e.TrainerId }).IsUnique();
        });
    }

    private static void ConfigureWorkoutReview(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<WorkoutReview>(entity =>
        {
            entity.ToTable("workout_reviews");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.WorkoutId).HasColumnName("workout_id");
            entity.Property(e => e.Rating).HasColumnName("rating");
            entity.Property(e => e.Comment).HasColumnName("comment").HasColumnType("text");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");

            entity.HasOne(e => e.User)
                .WithMany(u => u.Reviews)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Workout)
                .WithMany(w => w.Reviews)
                .HasForeignKey(e => e.WorkoutId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(e => new { e.UserId, e.WorkoutId }).IsUnique();
        });
    }
}
