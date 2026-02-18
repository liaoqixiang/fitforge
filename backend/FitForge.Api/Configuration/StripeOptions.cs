namespace FitForge.Api.Configuration;

public class StripeOptions
{
    public const string SectionName = "Stripe";
    public string SecretKey { get; set; } = string.Empty;
    public string PublishableKey { get; set; } = string.Empty;
    public string WebhookSecret { get; set; } = string.Empty;
    public string PremiumMonthlyPriceId { get; set; } = string.Empty;
    public string PremiumYearlyPriceId { get; set; } = string.Empty;
    public string TrainerProPriceId { get; set; } = string.Empty;
}
