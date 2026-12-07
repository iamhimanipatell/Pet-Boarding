using System;
using System.ComponentModel.DataAnnotations;

namespace PetBoarding.Api.Models;

public class BookingRequest
{
    public int Id { get; set; }

    [Required]
    [StringLength(100)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [StringLength(20)]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(100)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string PetName { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string PetType { get; set; } = string.Empty; // e.g., Dog, Cat

    [StringLength(50)]
    public string? Breed { get; set; } // Optional field

    [Required]
    public int PetAge { get; set; }

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    [Required]
    [StringLength(50)]
    public string ServiceType { get; set; } = string.Empty; // e.g., Boarding, Daycare, Grooming

    [StringLength(500)]
    public string? SpecialRequirements { get; set; } // Optional field

    [StringLength(1000)]
    public string? Message { get; set; } // Optional field

    [Required]
    [StringLength(20)]
    public string Status { get; set; } = "Pending"; // e.g., Pending, Contacted, Confirmed, Completed, Rejected, Cancelled

    [Required]
    public bool CapacityReserved { get; set; } = false;

    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [StringLength(255)]
    public string? PetPhotoUrl { get; set; }
}
