using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetBoarding.Api.Data;
using PetBoarding.Api.DTOs;
using PetBoarding.Api.Models;
using PetBoarding.Api.Services;

namespace PetBoarding.Api.Controllers;

[ApiController]
[Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IImageStorageService _imageStorage;

    public ReviewsController(AppDbContext context, IImageStorageService imageStorage)
    {
        _context = context;
        _imageStorage = imageStorage;
    }

    [HttpPost]
    public async Task<IActionResult> SubmitReview([FromForm] CreateReviewRequestDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        string? petPhotoUrl = null;

        if (dto.PetPhoto != null && dto.PetPhoto.Length > 0)
        {
            try
            {
                petPhotoUrl = await _imageStorage.SaveImageAsync(dto.PetPhoto, "reviews");
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = $"Failed to upload pet photo: {ex.Message}" });
            }
        }

        var review = new Review
        {
            CustomerName = dto.CustomerName.Trim(),
            Rating = dto.Rating,
            ReviewText = dto.ReviewText.Trim(),
            PetName = dto.PetName?.Trim(),
            PetPhotoUrl = petPhotoUrl,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        try
        {
            await _context.Reviews.AddAsync(review);
            await _context.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            if (petPhotoUrl != null)
            {
                _imageStorage.DeleteImage(petPhotoUrl);
            }
            return StatusCode(500, new { success = false, message = $"An error occurred while saving the review: {ex.Message}" });
        }

        return StatusCode(201, new
        {
            success = true,
            message = "Thank you! Your review has been submitted and is currently pending administrator approval.",
            reviewId = review.Id
        });
    }

    [HttpGet("approved")]
    public async Task<IActionResult> GetApprovedReviews()
    {
        var reviews = await _context.Reviews
            .Where(r => r.Status == "Approved")
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new ReviewResponseDto
            {
                Id = r.Id,
                CustomerName = r.CustomerName,
                Rating = r.Rating,
                ReviewText = r.ReviewText,
                PetName = r.PetName,
                PetPhotoUrl = r.PetPhotoUrl,
                Status = r.Status,
                CreatedAt = r.CreatedAt
            })
            .ToListAsync();

        return Ok(reviews);
    }
}
