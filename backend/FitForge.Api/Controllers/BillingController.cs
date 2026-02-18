using FitForge.Api.Middleware;
using FitForge.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FitForge.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BillingController : ControllerBase
{
    private readonly StripeService _stripeService;
    private readonly UsageService _usageService;

    public BillingController(StripeService stripeService, UsageService usageService)
    {
        _stripeService = stripeService;
        _usageService = usageService;
    }

    public record CheckoutRequest(string Tier, string SuccessUrl, string CancelUrl);

    [HttpPost("checkout")]
    public async Task<IActionResult> CreateCheckout([FromBody] CheckoutRequest request)
    {
        var userId = User.GetUserId();
        var url = await _stripeService.CreateCheckoutSessionAsync(userId, request.Tier, request.SuccessUrl, request.CancelUrl);
        return Ok(new { url });
    }

    public record PortalRequest(string ReturnUrl);

    [HttpPost("portal")]
    public async Task<IActionResult> CreatePortal([FromBody] PortalRequest request)
    {
        var userId = User.GetUserId();
        var session = await _stripeService.CreatePortalSessionAsync(userId, request.ReturnUrl);
        return Ok(new { url = session.Url });
    }

    [HttpGet("status")]
    public async Task<IActionResult> GetStatus()
    {
        var userId = User.GetUserId();
        var tier = await _usageService.GetUserTierAsync(userId);
        var active = tier >= Data.Entities.SubscriptionTier.Premium;
        return Ok(new { active, tier = tier.ToString() });
    }
}
