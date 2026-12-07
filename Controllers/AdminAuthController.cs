using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetBoarding.Api.Data;
using PetBoarding.Api.DTOs;
using PetBoarding.Api.Services;

namespace PetBoarding.Api.Controllers;

[ApiController]
[Route("api/admin")]
public class AdminAuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly JwtTokenService _jwtService;

    public AdminAuthController(AppDbContext context, JwtTokenService jwtService)
    {
        _context = context;
        _jwtService = jwtService;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] AdminLoginRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var normalizedEmail = request.Email.Trim().ToLower();
        var admin = await _context.Admins.FirstOrDefaultAsync(a => a.Email.ToLower() == normalizedEmail);

        if (admin == null || !BCrypt.Net.BCrypt.Verify(request.Password, admin.PasswordHash))
        {
            return Unauthorized(new { success = false, message = "Invalid email or password." });
        }

        var (token, expiresAt) = _jwtService.GenerateToken(admin);

        return Ok(new AdminLoginResponse
        {
            Success = true,
            Token = token,
            ExpiresAt = expiresAt,
            Admin = new AdminDto
            {
                Id = admin.Id,
                Name = admin.Name,
                Email = admin.Email
            }
        });
    }
}
