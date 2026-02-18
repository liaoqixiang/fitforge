using FitForge.Api.Configuration;
using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Stripe;

namespace FitForge.Api.Services;

public class StripeWebhookHandler
{
    private readonly AppDbContext _db;
    private readonly StripeOptions _options;
    private readonly ILogger<StripeWebhookHandler> _logger;

    public StripeWebhookHandler(AppDbContext db, IOptions<StripeOptions> options, ILogger<StripeWebhookHandler> logger)
    {
        _db = db;
        _options = options.Value;
        _logger = logger;
    }

    public async Task HandleAsync(string json, string signature)
    {
        var stripeEvent = EventUtility.ConstructEvent(json, signature, _options.WebhookSecret);

        switch (stripeEvent.Type)
        {
            case EventTypes.CheckoutSessionCompleted:
                await HandleCheckoutCompleted(stripeEvent);
                break;
            case EventTypes.InvoicePaymentSucceeded:
                await HandlePaymentSucceeded(stripeEvent);
                break;
            case EventTypes.InvoicePaymentFailed:
                await HandlePaymentFailed(stripeEvent);
                break;
            case EventTypes.CustomerSubscriptionDeleted:
                await HandleSubscriptionDeleted(stripeEvent);
                break;
            default:
                _logger.LogInformation("Unhandled Stripe event: {Type}", stripeEvent.Type);
                break;
        }
    }

    private async Task HandleCheckoutCompleted(Event stripeEvent)
    {
        var session = stripeEvent.Data.Object as Stripe.Checkout.Session;
        if (session == null) return;

        var userId = Guid.Parse(session.Metadata["userId"]);
        var tier = session.Metadata.GetValueOrDefault("tier", "premium-monthly");

        var subscriptionTier = tier switch
        {
            "trainer-pro" => SubscriptionTier.TrainerPro,
            _ => SubscriptionTier.Premium
        };

        var subscription = await _db.Subscriptions.FirstOrDefaultAsync(s => s.UserId == userId);
        if (subscription == null)
        {
            subscription = new Data.Entities.Subscription { UserId = userId };
            _db.Subscriptions.Add(subscription);
        }

        subscription.Tier = subscriptionTier;
        subscription.Status = Data.Entities.SubscriptionStatus.Active;
        subscription.StripeSubscriptionId = session.SubscriptionId;
        subscription.CurrentPeriodStart = DateTime.UtcNow;
        subscription.CurrentPeriodEnd = DateTime.UtcNow.AddMonths(1);

        // If TrainerPro, upgrade user role
        if (subscriptionTier == SubscriptionTier.TrainerPro)
        {
            var user = await _db.Users.FindAsync(userId);
            if (user != null && user.Role == UserRole.User)
            {
                user.Role = UserRole.Trainer;
                user.UpdatedAt = DateTime.UtcNow;

                // Create trainer profile if not exists
                if (!await _db.TrainerProfiles.AnyAsync(t => t.UserId == userId))
                {
                    _db.TrainerProfiles.Add(new TrainerProfile
                    {
                        UserId = userId,
                        DisplayName = user.Name
                    });
                }
            }
        }

        await _db.SaveChangesAsync();
        _logger.LogInformation("Subscription activated for user {UserId}, tier: {Tier}", userId, subscriptionTier);
    }

    private async Task HandlePaymentSucceeded(Event stripeEvent)
    {
        var invoice = stripeEvent.Data.Object as Invoice;
        if (invoice?.SubscriptionId == null) return;

        var subscription = await _db.Subscriptions.FirstOrDefaultAsync(s => s.StripeSubscriptionId == invoice.SubscriptionId);
        if (subscription == null) return;

        subscription.Status = Data.Entities.SubscriptionStatus.Active;
        subscription.CurrentPeriodStart = invoice.PeriodStart;
        subscription.CurrentPeriodEnd = invoice.PeriodEnd;
        await _db.SaveChangesAsync();
    }

    private async Task HandlePaymentFailed(Event stripeEvent)
    {
        var invoice = stripeEvent.Data.Object as Invoice;
        if (invoice?.SubscriptionId == null) return;

        var subscription = await _db.Subscriptions.FirstOrDefaultAsync(s => s.StripeSubscriptionId == invoice.SubscriptionId);
        if (subscription == null) return;

        subscription.Status = Data.Entities.SubscriptionStatus.PastDue;
        await _db.SaveChangesAsync();
    }

    private async Task HandleSubscriptionDeleted(Event stripeEvent)
    {
        var stripeSub = stripeEvent.Data.Object as Stripe.Subscription;
        if (stripeSub == null) return;

        var subscription = await _db.Subscriptions.FirstOrDefaultAsync(s => s.StripeSubscriptionId == stripeSub.Id);
        if (subscription == null) return;

        subscription.Status = Data.Entities.SubscriptionStatus.Cancelled;
        await _db.SaveChangesAsync();
    }
}
