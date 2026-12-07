using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace PetBoarding.Api.DTOs;

public class CreateBookingRequestDto : IValidatableObject
{
    public IFormFile? PetPhoto { get; set; }

    [Required]
    [StringLength(100)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [StringLength(20)]
    public string PhoneNumber { get; set; } = string.Empty;

    [EmailAddress]
    [StringLength(100)]
    public string? Email { get; set; }

    [Required]
    [StringLength(50)]
    public string PetName { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string PetType { get; set; } = string.Empty; // e.g., Dog, Cat

    [StringLength(50)]
    public string? Breed { get; set; }

    [Required]
    [Range(0, 100)]
    public int PetAge { get; set; }

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    [Required]
    [StringLength(50)]
    public string ServiceType { get; set; } = string.Empty; // e.g., Boarding, Daycare, Grooming

    [StringLength(500)]
    public string? SpecialRequirements { get; set; }

    [StringLength(1000)]
    public string? Message { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (EndDate.Date < StartDate.Date)
        {
            yield return new ValidationResult(
                "End date cannot be before start date.",
                new[] { nameof(EndDate) }
            );
        }
    }
}
