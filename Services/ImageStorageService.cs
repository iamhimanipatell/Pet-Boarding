using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;

namespace PetBoarding.Api.Services;

public class ImageStorageService : IImageStorageService
{
    private readonly IWebHostEnvironment _env;
    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".webp" };
    private static readonly string[] AllowedMimeTypes = { "image/jpeg", "image/png", "image/webp" };
    private const long MaxFileSizeBytes = 5 * 1024 * 1024; // 5 MB

    public ImageStorageService(IWebHostEnvironment env)
    {
        _env = env;
    }

    public async Task<string> SaveImageAsync(IFormFile file, string subFolder)
    {
        if (file == null || file.Length == 0)
        {
            throw new ArgumentException("Uploaded file is empty or missing.");
        }

        if (file.Length > MaxFileSizeBytes)
        {
            throw new ArgumentException("Uploaded file exceeds the maximum size limit of 5 MB.");
        }

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(extension))
        {
            throw new ArgumentException($"Unsupported file extension '{extension}'. Allowed formats: jpg, jpeg, png, webp.");
        }

        var mimeType = file.ContentType.ToLowerInvariant();
        if (!AllowedMimeTypes.Contains(mimeType))
        {
            throw new ArgumentException($"Unsupported MIME type '{mimeType}'. Allowed types: image/jpeg, image/png, image/webp.");
        }

        // Validate subFolder to prevent path traversal
        if (subFolder.Contains("..") || subFolder.Contains("/") || subFolder.Contains("\\"))
        {
            throw new ArgumentException("Invalid folder destination.");
        }

        // Ensure target folder exists
        var uploadsFolder = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), "uploads", subFolder);
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        // Generate safe unique filename
        var uniqueFileName = $"{Guid.NewGuid()}{extension}";
        var physicalPath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var stream = new FileStream(physicalPath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Return public relative path
        return $"/uploads/{subFolder}/{uniqueFileName}";
    }

    public void DeleteImage(string relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath)) return;

        // Prevent directory traversal attacks when deleting files
        var cleanPath = relativePath.Replace('/', Path.DirectorySeparatorChar).TrimStart(Path.DirectorySeparatorChar);
        if (cleanPath.Contains("..")) return;

        var physicalPath = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), cleanPath);

        if (File.Exists(physicalPath))
        {
            try
            {
                File.Delete(physicalPath);
            }
            catch
            {
                // Silently absorb delete exceptions on rollback to avoid overriding original db exceptions
            }
        }
    }
}
