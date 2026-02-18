using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using FitForge.Api.Configuration;
using FitForge.Api.Data;
using FitForge.Api.Data.Entities;
using FitForge.Api.Middleware;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace FitForge.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly AuthOptions _authOptions;

    public UserController(AppDbContext db, IOptions<AuthOptions> authOptions)
    {
        _db = db;
        _authOptions = authOptions.Value;
    }

    public record SyncUserRequest(string Email, string Name, string? AvatarUrl, string AuthProvider, string AuthProviderAccountId);

    [HttpPost("sync")]
    public async Task<IActionResult> SyncUser([FromBody] SyncUserRequest request)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u =>
            u.AuthProvider == request.AuthProvider &&
            u.AuthProviderAccountId == request.AuthProviderAccountId);

        if (user == null)
        {
            user = new User
            {
                Email = request.Email,
                Name = request.Name,
                AvatarUrl = request.AvatarUrl,
                AuthProvider = request.AuthProvider,
                AuthProviderAccountId = request.AuthProviderAccountId
            };
            _db.Users.Add(user);
        }
        else
        {
            user.Email = request.Email;
            user.Name = request.Name;
            user.AvatarUrl = request.AvatarUrl;
            user.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();

        var token = GenerateJwt(user);
        return Ok(new { user.Id, user.Email, user.Name, user.AvatarUrl, user.Role, Token = token });
    }

    private string GenerateJwt(User user)
    {
        var secret = _authOptions.Secret ?? "default-secret-key-for-development-minimum-length-32-chars";
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
            new Claim("sub", user.Id.ToString()),
        };

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddDays(30),
            SigningCredentials = creds,
            Issuer = string.IsNullOrEmpty(_authOptions.Issuer) ? null : _authOptions.Issuer,
            Audience = string.IsNullOrEmpty(_authOptions.Audience) ? null : _authOptions.Audience,
        };

        var handler = new JwtSecurityTokenHandler();
        var jwt = handler.CreateToken(tokenDescriptor);
        return handler.WriteToken(jwt);
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var userId = User.GetUserId();
        var user = await _db.Users
            .Include(u => u.Subscription)
            .Include(u => u.TrainerProfile)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) return NotFound();

        return Ok(new
        {
            user.Id,
            user.Email,
            user.Name,
            user.AvatarUrl,
            user.Role,
            Subscription = user.Subscription == null ? null : new
            {
                user.Subscription.Tier,
                user.Subscription.Status,
                user.Subscription.CurrentPeriodEnd
            },
            TrainerProfileId = user.TrainerProfile?.Id
        });
    }

    public record UpdateProfileRequest(string? Name, string? AvatarUrl);

    [Authorize]
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
    {
        var userId = User.GetUserId();
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return NotFound();

        if (request.Name != null) user.Name = request.Name;
        if (request.AvatarUrl != null) user.AvatarUrl = request.AvatarUrl;
        user.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(new { user.Id, user.Email, user.Name, user.AvatarUrl });
    }
}
