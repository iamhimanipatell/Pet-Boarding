using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using PetBoarding.Api.Models;

namespace PetBoarding.Api.Services;

public class JwtTokenService
{
    private readonly IConfiguration _configuration;

    public JwtTokenService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public (string Token, DateTime ExpiresAt) GenerateToken(Admin admin)
    {
        var key = _configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT signing Key is not configured.");
        var issuer = _configuration["Jwt:Issuer"] ?? "PetBoarding.Api";
        var audience = _configuration["Jwt:Audience"] ?? "PetBoarding.Admin";
        var expiryMinutesStr = _configuration["Jwt:ExpiryMinutes"] ?? "60";
        
        if (!double.TryParse(expiryMinutesStr, out double expiryMinutes))
        {
            expiryMinutes = 60;
        }

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, admin.Id.ToString()),
            new Claim(ClaimTypes.Email, admin.Email),
            new Claim(ClaimTypes.Name, admin.Name)
        };

        var expiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes);

        var tokenDescriptor = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials);

        var token = new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);

        return (token, expiresAt);
    }
}
