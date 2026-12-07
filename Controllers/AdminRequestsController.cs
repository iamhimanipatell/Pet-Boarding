using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetBoarding.Api.Data;
using PetBoarding.Api.DTOs;
using PetBoarding.Api.Services;

namespace PetBoarding.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/admin/requests")]
public class AdminRequestsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly BookingRequestService _requestService;

    public AdminRequestsController(AppDbContext context, BookingRequestService requestService)
    {
        _context = context;
        _requestService = requestService;
    }

    [HttpGet]
    public async Task<IActionResult> GetRequests(
        [FromQuery] string? status,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
        var query = _context.BookingRequests.AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(r => r.Status == status.Trim());
        }

        if (startDate.HasValue)
        {
            query = query.Where(r => r.StartDate >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(r => r.EndDate <= endDate.Value);
        }

        var requests = await query
            .OrderByDescending(r => r.CreatedAt)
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

        return Ok(requests);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetRequestById(int id)
    {
        var r = await _context.BookingRequests.FindAsync(id);
        if (r == null)
        {
            return NotFound(new { success = false, message = $"Booking request with ID {id} was not found." });
        }

        var dto = new BookingRequestResponseDto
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
        };

        return Ok(dto);
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateRequestStatus(int id, [FromBody] UpdateRequestStatusDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var (success, message) = await _requestService.UpdateStatusAsync(id, dto.Status);
        
        if (!success)
        {
            if (message.Contains("not found", StringComparison.OrdinalIgnoreCase))
            {
                return NotFound(new { success = false, message });
            }

            if (message.Contains("capacity", StringComparison.OrdinalIgnoreCase) || 
                message.Contains("slot", StringComparison.OrdinalIgnoreCase))
            {
                return Conflict(new { success = false, message });
            }

            return BadRequest(new { success = false, message });
        }

        return Ok(new { success = true, message });
    }
}
