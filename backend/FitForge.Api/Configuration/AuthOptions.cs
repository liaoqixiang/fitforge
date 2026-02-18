namespace FitForge.Api.Configuration;

public class AuthOptions
{
    public const string SectionName = "Auth";
    public string Secret { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public string FrontendUrl { get; set; } = "http://localhost:3000";
}
