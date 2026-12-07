using System.ComponentModel.DataAnnotations;

namespace PetBoarding.Api.DTOs;

public class AdminLoginRequest
{
    [Required]
    [EmailAddress]
    [StringLength(100)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Password { get; set; } = string.Empty;
}
