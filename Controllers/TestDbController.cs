using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetBoarding.Api.Data;
using PetBoarding.Api.Models;

namespace PetBoarding.Api.Controllers;

[ApiController]
[Route("api/test-db")]
public class TestDbController : ControllerBase
{
    private readonly AppDbContext _context;

    public TestDbController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> TestConnection()
    {
        try
        {
            bool canConnect = await _context.Database.CanConnectAsync();
            if (!canConnect)
            {
                return StatusCode(500, new { success = false, message = "Could not connect to the SQL Server database. Check connection string or service status." });
            }

            // Fetch table counts to prove read operations are working
            var counts = new
            {
                Owners = await _context.Owners.CountAsync(),
                Pets = await _context.Pets.CountAsync(),
                BoardingSlots = await _context.BoardingSlots.CountAsync(),
                Bookings = await _context.Bookings.CountAsync(),
                Admins = await _context.Admins.CountAsync(),
                BookingRequests = await _context.BookingRequests.CountAsync(),
                Reviews = await _context.Reviews.CountAsync()
            };

            return Ok(new
            {
                success = true,
                message = "Successfully connected to SQL Server database!",
                counts
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = "An error occurred while connecting to the database.", error = ex.Message });
        }
    }

    [HttpPost("seed")]
    public async Task<IActionResult> SeedDatabase()
    {
        try
        {
            bool canConnect = await _context.Database.CanConnectAsync();
            if (!canConnect)
            {
                return StatusCode(500, new { success = false, message = "Could not connect to database to seed." });
            }

            // Seed some Boarding Slots if the database is completely empty of slots
            if (!await _context.BoardingSlots.AnyAsync())
            {
                var today = DateTime.Today;
                var slots = new List<BoardingSlot>();
                for (int i = 0; i < 7; i++)
                {
                    slots.Add(new BoardingSlot
                    {
                        Date = today.AddDays(i),
                        Capacity = 10,
                        SlotsBooked = 0
                    });
                }
                await _context.BoardingSlots.AddRangeAsync(slots);
                await _context.SaveChangesAsync();

                return Ok(new { success = true, message = "Seeded 7 default boarding slots for the upcoming week!" });
            }

            return Ok(new { success = true, message = "Boarding slots already exist. No seeding performed." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = "An error occurred while seeding the database.", error = ex.Message });
        }
    }
}
