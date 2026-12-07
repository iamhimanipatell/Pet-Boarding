using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using PetBoarding.Api.Data;
using PetBoarding.Api.Models;

namespace PetBoarding.Api.Services;

public class BookingRequestService
{
    private const int FallbackDailyCapacity = 10;
    private readonly AppDbContext _context;
    private readonly int _defaultDailyCapacity;

    public BookingRequestService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _defaultDailyCapacity = configuration.GetValue<int?>("Boarding:DefaultDailyCapacity") is int cap && cap > 0
            ? cap
            : FallbackDailyCapacity;
    }

    public bool IsValidTransition(string currentStatus, string newStatus)
    {
        return (currentStatus, newStatus) switch
        {
            ("Pending", "Contacted") => true,
            ("Pending", "Confirmed") => true,
            ("Pending", "Rejected") => true,
            ("Pending", "Cancelled") => true,
            
            ("Contacted", "Confirmed") => true,
            ("Contacted", "Rejected") => true,
            ("Contacted", "Cancelled") => true,
            
            ("Confirmed", "Completed") => true,
            ("Confirmed", "Cancelled") => true,
            
            _ => false
        };
    }

    public async Task<(bool Success, string Message)> UpdateStatusAsync(int id, string newStatus)
    {
        var request = await _context.BookingRequests.FindAsync(id);
        if (request == null)
        {
            return (false, "Booking request not found.");
        }

        string targetStatus = newStatus.Trim();
        var allowedStatuses = new[] { "Pending", "Contacted", "Confirmed", "Completed", "Rejected", "Cancelled" };
        if (!allowedStatuses.Contains(targetStatus, StringComparer.OrdinalIgnoreCase))
        {
            return (false, $"Invalid status: {newStatus}. Allowed values: Pending, Contacted, Confirmed, Completed, Rejected, Cancelled.");
        }

        targetStatus = allowedStatuses.First(s => s.Equals(targetStatus, StringComparison.OrdinalIgnoreCase));

        if (request.Status.Equals(targetStatus, StringComparison.OrdinalIgnoreCase))
        {
            return (true, "Status is already set to the target status.");
        }

        if (!IsValidTransition(request.Status, targetStatus))
        {
            return (false, $"Transition from {request.Status} to {targetStatus} is not allowed.");
        }

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            if (targetStatus == "Confirmed")
            {
                if (!request.CapacityReserved)
                {
                    var startDate = request.StartDate.Date;
                    var endDate = request.EndDate.Date;
                    
                    var totalDays = (endDate - startDate).Days + 1;
                    var requiredDates = Enumerable.Range(0, totalDays)
                        .Select(offset => startDate.AddDays(offset))
                        .ToList();

                    var slots = await _context.BoardingSlots
                        .Where(s => requiredDates.Contains(s.Date))
                        .ToListAsync();

                    foreach (var date in requiredDates)
                    {
                        var slot = slots.FirstOrDefault(s => s.Date == date);
                        if (slot == null)
                        {
                            slot = new BoardingSlot
                            {
                                Date = date,
                                Capacity = _defaultDailyCapacity,
                                SlotsBooked = 0
                            };
                            await _context.BoardingSlots.AddAsync(slot);
                            slots.Add(slot);
                        }

                        var remaining = slot.Capacity - slot.SlotsBooked;
                        if (remaining <= 0)
                        {
                            return (false, $"Insufficient capacity on date {date:yyyy-MM-dd}.");
                        }
                    }

                    foreach (var date in requiredDates)
                    {
                        var slot = slots.First(s => s.Date == date);
                        slot.SlotsBooked += 1;
                    }

                    request.CapacityReserved = true;
                }
            }
            else if (targetStatus == "Cancelled")
            {
                if (request.CapacityReserved)
                {
                    var startDate = request.StartDate.Date;
                    var endDate = request.EndDate.Date;

                    var totalDays = (endDate - startDate).Days + 1;
                    var requiredDates = Enumerable.Range(0, totalDays)
                        .Select(offset => startDate.AddDays(offset))
                        .ToList();

                    var slots = await _context.BoardingSlots
                        .Where(s => requiredDates.Contains(s.Date))
                        .ToListAsync();

                    foreach (var date in requiredDates)
                    {
                        var slot = slots.FirstOrDefault(s => s.Date == date);
                        if (slot != null)
                        {
                            slot.SlotsBooked = Math.Max(0, slot.SlotsBooked - 1);
                        }
                    }

                    request.CapacityReserved = false;
                }
            }

            request.Status = targetStatus;
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return (true, "Status updated successfully.");
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return (false, $"An error occurred: {ex.Message}");
        }
    }
}
