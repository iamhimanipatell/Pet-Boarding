using System.Collections.Generic;

namespace PetBoarding.Api.DTOs;

public class DashboardSummaryResponseDto
{
    public int TotalRequests { get; set; }
    public int PendingRequests { get; set; }
    public int ContactedRequests { get; set; }
    public int ConfirmedBookings { get; set; }
    public int CompletedBookings { get; set; }
    public int RejectedRequests { get; set; }
    public int CancelledRequests { get; set; }
    public List<BookingRequestResponseDto> RecentRequests { get; set; } = new();
    
    // Overall Slot/Capacity summary stats (e.g. sum of all slots in system)
    public int TotalCapacity { get; set; }
    public int TotalSlotsBooked { get; set; }
    public int RemainingCapacity { get; set; }

    // Reviews summary stats
    public int TotalReviews { get; set; }
    public int PendingReviews { get; set; }
    public int ApprovedReviews { get; set; }
    public int RejectedReviews { get; set; }
}
