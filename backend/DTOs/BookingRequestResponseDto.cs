using System;

namespace PetBoarding.Api.DTOs;

public class BookingRequestResponseDto
{
    public int Id { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PetName { get; set; } = string.Empty;
    public string PetType { get; set; } = string.Empty;
    public string? Breed { get; set; }
    public int PetAge { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string ServiceType { get; set; } = string.Empty;
    public string? SpecialRequirements { get; set; }
    public string? Message { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool CapacityReserved { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? PetPhotoUrl { get; set; }
}
