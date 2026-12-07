using System;

namespace PetBoarding.Api.DTOs;

public class AdminLoginResponse
{
    public bool Success { get; set; }
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public AdminDto Admin { get; set; } = null!;
}

public class AdminDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
}
