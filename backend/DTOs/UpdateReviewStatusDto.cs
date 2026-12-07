using System.ComponentModel.DataAnnotations;

namespace PetBoarding.Api.DTOs;

public class UpdateReviewStatusDto
{
    [Required]
    [RegularExpression("^(Approved|Rejected)$", ErrorMessage = "Status must be either Approved or Rejected.")]
    public string Status { get; set; } = string.Empty;
}
