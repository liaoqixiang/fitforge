namespace FitForge.Api.Configuration;

public class BlobStorageOptions
{
    public const string SectionName = "BlobStorage";
    public string ConnectionString { get; set; } = string.Empty;
    public string VideoContainer { get; set; } = "workout-videos";
    public string ThumbnailContainer { get; set; } = "thumbnails";
    public string TrainerAssetsContainer { get; set; } = "trainer-assets";
    public string CdnBaseUrl { get; set; } = string.Empty;
}
