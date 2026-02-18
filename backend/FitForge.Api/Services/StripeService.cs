using FitForge.Api.Configuration;
using FitForge.Api.Data;
using Microsoft.Extensions.Options;
using Stripe;
using Stripe.Checkout;

namespace FitForge.Api.Services;

public class StripeService
{
    private readonly StripeOptions _options;
    private readonly AppDbContext _db;

    public StripeService(IOptions<StripeOptions> options, AppDbContext db)
    {
        _options = options.Value;
        _db = db;
        StripeConfiguration.ApiKey = _options.SecretKey;
    }

    public async Task<string> CreateCheckoutSessionAsync(Guid userId, string tier, string successUrl, string cancelUrl)
    {
        var user = await _db.Users.FindAsync(userId) ?? throw new InvalidOperationException("User not found");

        if (string.IsNullOrEmpty(user.StripeCustomerId))
        {
            var customerService = new CustomerService();
            var customer = await customerService.CreateAsync(new CustomerCreateOptions
            {
                Email = user.Email,
                Name = user.Name,
                Metadata = new Dictionary<string, string> { { "userId", userId.ToString() } }
            });
            user.StripeCustomerId = customer.Id;
            await _db.SaveChangesAsync();
        }

        var priceId = tier switch
        {
            "premium-monthly" => _options.PremiumMonthlyPriceId,
            "premium-yearly" => _options.PremiumYearlyPriceId,
            "trainer-pro" => _options.TrainerProPriceId,
            _ => throw new ArgumentException($"Unknown tier: {tier}")
        };

        var sessionOptions = new SessionCreateOptions
        {
            Customer = user.StripeCustomerId,
            PaymentMethodTypes = new List<string> { "card" },
            LineItems = new List<SessionLineItemOptions>
            {
                new() { Price = priceId, Quantity = 1 }
            },
            Mode = "subscription",
            SuccessUrl = successUrl,
            CancelUrl = cancelUrl,
            Metadata = new Dictionary<string, string>
            {
                { "userId", userId.ToString() },
                { "tier", tier }
            }
        };

        var sessionService = new SessionService();
        var session = await sessionService.CreateAsync(sessionOptions);
        return session.Url;
    }

    public async Task<Stripe.BillingPortal.Session> CreatePortalSessionAsync(Guid userId, string returnUrl)
    {
        var user = await _db.Users.FindAsync(userId) ?? throw new InvalidOperationException("User not found");
        if (string.IsNullOrEmpty(user.StripeCustomerId))
            throw new InvalidOperationException("No Stripe customer found");

        var portalService = new Stripe.BillingPortal.SessionService();
        return await portalService.CreateAsync(new Stripe.BillingPortal.SessionCreateOptions
        {
            Customer = user.StripeCustomerId,
            ReturnUrl = returnUrl
        });
    }
}
