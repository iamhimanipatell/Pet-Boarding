using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PetBoarding.Api.Models;

public class Review
{
    public int Id { get; set; }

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

    [StringLength(255)]
    public string? PetPhotoUrl { get; set; }

    [Required]
    [StringLength(20)]
    public string Status { get; set; } = "Pending"; // e.g., Pending, Approved, Rejected

    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? ReviewedAt { get; set; }

    public int? ReviewedByAdminId { get; set; }

    [ForeignKey(nameof(ReviewedByAdminId))]
    public Admin? ReviewedByAdmin { get; set; }
}
