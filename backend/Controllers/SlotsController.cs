using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetBoarding.Api.Data;
using PetBoarding.Api.DTOs;

namespace PetBoarding.Api.Controllers;

[ApiController]
[Route("api/slots")]
public class SlotsController : ControllerBase
{
    private readonly AppDbContext _context;

    public SlotsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("available")]
    public async Task<IActionResult> GetAvailableSlot([FromQuery] string? date)
    {
        if (string.IsNullOrWhiteSpace(date))
        {
            return BadRequest(new { success = false, message = "Date query parameter is required." });
        }

        if (!DateTime.TryParse(date, out DateTime parsedDate))
        {
            return BadRequest(new { success = false, message = "Invalid date format. Please use YYYY-MM-DD." });
        }

        var dateOnly = parsedDate.Date;
        var slot = await _context.BoardingSlots
            .FirstOrDefaultAsync(s => s.Date == dateOnly);

        if (slot == null)
        {
            return Ok(new
            {
                success = true,
                message = $"No boarding slots have been configured for {dateOnly:yyyy-MM-dd}.",
                available = false,
                slot = (AvailableSlotResponseDto?)null
            });
        }

        var remaining = slot.Capacity - slot.SlotsBooked;
        var dto = new AvailableSlotResponseDto
        {
            Date = slot.Date,
            Capacity = slot.Capacity,
            SlotsBooked = slot.SlotsBooked,
            RemainingSlots = remaining,
            IsAvailable = remaining > 0
        };

        return Ok(new
        {
            success = true,
            available = dto.IsAvailable,
            slot = dto
        });
    }
}
