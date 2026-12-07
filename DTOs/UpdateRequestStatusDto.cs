using System.ComponentModel.DataAnnotations;

namespace PetBoarding.Api.DTOs;

public class UpdateRequestStatusDto
{
    [Required]
    [StringLength(20)]
    public string Status { get; set; } = string.Empty;
}
