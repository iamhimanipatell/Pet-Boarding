using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetBoarding.Api.Data;
using PetBoarding.Api.DTOs;

namespace PetBoarding.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/admin/dashboard")]
public class AdminDashboardController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminDashboardController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var totalRequests = await _context.BookingRequests.CountAsync();
        var pendingRequests = await _context.BookingRequests.CountAsync(r => r.Status == "Pending");
        var contactedRequests = await _context.BookingRequests.CountAsync(r => r.Status == "Contacted");
        var confirmedBookings = await _context.BookingRequests.CountAsync(r => r.Status == "Confirmed");
        var completedBookings = await _context.BookingRequests.CountAsync(r => r.Status == "Completed");
        var rejectedRequests = await _context.BookingRequests.CountAsync(r => r.Status == "Rejected");
        var cancelledRequests = await _context.BookingRequests.CountAsync(r => r.Status == "Cancelled");

        var recentRequests = await _context.BookingRequests
            .OrderByDescending(r => r.CreatedAt)
            .Take(5)
            .Select(r => new BookingRequestResponseDto
            {
                Id = r.Id,
                CustomerName = r.CustomerName,
                PhoneNumber = r.PhoneNumber,
                Email = r.Email,
                PetName = r.PetName,
                PetType = r.PetType,
                Breed = r.Breed,
                PetAge = r.PetAge,
                StartDate = r.StartDate,
                EndDate = r.EndDate,
                ServiceType = r.ServiceType,
                SpecialRequirements = r.SpecialRequirements,
                Message = r.Message,
                Status = r.Status,
                CapacityReserved = r.CapacityReserved,
                CreatedAt = r.CreatedAt,
                PetPhotoUrl = r.PetPhotoUrl
            })
            .ToListAsync();

        var slotsData = await _context.BoardingSlots
            .Select(s => new { s.Capacity, s.SlotsBooked })
            .ToListAsync();

        var totalCapacity = slotsData.Sum(s => s.Capacity);
        var totalSlotsBooked = slotsData.Sum(s => s.SlotsBooked);
        var remainingCapacity = totalCapacity - totalSlotsBooked;

        // Review counters
        var totalReviews = await _context.Reviews.CountAsync();
        var pendingReviews = await _context.Reviews.CountAsync(r => r.Status == "Pending");
        var approvedReviews = await _context.Reviews.CountAsync(r => r.Status == "Approved");
        var rejectedReviews = await _context.Reviews.CountAsync(r => r.Status == "Rejected");

        var summary = new DashboardSummaryResponseDto
        {
            TotalRequests = totalRequests,
            PendingRequests = pendingRequests,
            ContactedRequests = contactedRequests,
            ConfirmedBookings = confirmedBookings,
            CompletedBookings = completedBookings,
            RejectedRequests = rejectedRequests,
            CancelledRequests = cancelledRequests,
            RecentRequests = recentRequests,
            TotalCapacity = totalCapacity,
            TotalSlotsBooked = totalSlotsBooked,
            RemainingCapacity = remainingCapacity,
            TotalReviews = totalReviews,
            PendingReviews = pendingReviews,
            ApprovedReviews = approvedReviews,
            RejectedReviews = rejectedReviews
        };

        return Ok(summary);
    }
}
