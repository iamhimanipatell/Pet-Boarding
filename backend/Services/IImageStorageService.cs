using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace PetBoarding.Api.Services;

public interface IImageStorageService
{
    /// <summary>
    /// Validates and saves an uploaded image file to the local directory inside wwwroot/uploads/{subFolder}.
    /// </summary>
    /// <param name="file">The uploaded image file.</param>
    /// <param name="subFolder">Target directory under uploads (e.g., "pets" or "reviews").</param>
    /// <returns>Public-safe relative path of the saved image (e.g., /uploads/pets/guid.png).</returns>
    Task<string> SaveImageAsync(IFormFile file, string subFolder);

    /// <summary>
    /// Deletes an image by its relative path if it exists (for transactional rollback).
    /// </summary>
    /// <param name="relativePath">The relative path returned by SaveImageAsync.</param>
    void DeleteImage(string relativePath);
}
