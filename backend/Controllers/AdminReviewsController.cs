using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetBoarding.Api.Data;
using PetBoarding.Api.DTOs;
using PetBoarding.Api.Models;

namespace PetBoarding.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/admin/reviews")]
public class AdminReviewsController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminReviewsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetReviews([FromQuery] string? status)
    {
        var query = _context.Reviews.AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            var trimmedStatus = status.Trim();
            query = query.Where(r => r.Status == trimmedStatus);
        }

        var reviews = await query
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

    [HttpGet("{id}")]
    public async Task<IActionResult> GetReviewById(int id)
    {
        var review = await _context.Reviews.FindAsync(id);
        if (review == null)
        {
            return NotFound(new { success = false, message = $"Review with ID {id} was not found." });
        }

        var dto = new ReviewResponseDto
        {
            Id = review.Id,
            CustomerName = review.CustomerName,
            Rating = review.Rating,
            ReviewText = review.ReviewText,
            PetName = review.PetName,
            PetPhotoUrl = review.PetPhotoUrl,
            Status = review.Status,
            CreatedAt = review.CreatedAt
        };

        return Ok(dto);
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateReviewStatus(int id, [FromBody] UpdateReviewStatusDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var review = await _context.Reviews.FindAsync(id);
        if (review == null)
        {
            return NotFound(new { success = false, message = $"Review with ID {id} was not found." });
        }

        if (review.Status != "Pending")
        {
            return BadRequest(new { success = false, message = $"Review status transitions are only allowed from Pending. Current status: '{review.Status}'." });
        }

        var targetStatus = dto.Status.Trim();
        if (targetStatus != "Approved" && targetStatus != "Rejected")
        {
            return BadRequest(new { success = false, message = "Status must be Approved or Rejected." });
        }

        var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        int? adminId = null;
        if (int.TryParse(adminIdClaim, out int parsedAdminId))
        {
            adminId = parsedAdminId;
        }

        review.Status = targetStatus;
        review.ReviewedAt = DateTime.UtcNow;
        review.ReviewedByAdminId = adminId;

        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = $"Review status successfully updated to {targetStatus}.", reviewId = review.Id });
    }
}
