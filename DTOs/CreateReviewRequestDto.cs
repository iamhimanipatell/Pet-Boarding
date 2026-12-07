using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace PetBoarding.Api.DTOs;

public class CreateReviewRequestDto
{
    [Required]
    [StringLength(100)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [Range(1, 5)]
    public int Rating { get; set; }

    [Required]
    [StringLength(1000)]
    public string ReviewText { get; set; } = string.Empty;

    [StringLength(50)]
    public string? PetName { get; set; }

    public IFormFile? PetPhoto { get; set; }
}
