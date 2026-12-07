using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using PetBoarding.Api.Data;
using PetBoarding.Api.DTOs;
using PetBoarding.Api.Models;
using PetBoarding.Api.Services;

namespace PetBoarding.Api.Controllers;

[ApiController]
[Route("api/requests")]
public class RequestsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IImageStorageService _imageStorage;

    public RequestsController(AppDbContext context, IImageStorageService imageStorage)
    {
        _context = context;
        _imageStorage = imageStorage;
    }

    [HttpPost]
    public async Task<IActionResult> SubmitRequest([FromForm] CreateBookingRequestDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        string? petPhotoUrl = null;

        if (dto.PetPhoto != null && dto.PetPhoto.Length > 0)
        {
            try
            {
                petPhotoUrl = await _imageStorage.SaveImageAsync(dto.PetPhoto, "pets");
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { success = false, message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = $"Failed to upload pet photo: {ex.Message}" });
            }
        }

        var request = new BookingRequest
        {
            CustomerName = dto.CustomerName.Trim(),
            PhoneNumber = dto.PhoneNumber.Trim(),
            Email = dto.Email?.Trim() ?? string.Empty,
            PetName = dto.PetName.Trim(),
            PetType = dto.PetType.Trim(),
            Breed = dto.Breed?.Trim(),
            PetAge = dto.PetAge,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            ServiceType = dto.ServiceType.Trim(),
            SpecialRequirements = dto.SpecialRequirements?.Trim(),
            Message = dto.Message?.Trim(),
            Status = "Pending",
            CapacityReserved = false,
            CreatedAt = DateTime.UtcNow,
            PetPhotoUrl = petPhotoUrl
        };

        try
        {
            await _context.BookingRequests.AddAsync(request);
            await _context.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            if (petPhotoUrl != null)
            {
                _imageStorage.DeleteImage(petPhotoUrl);
            }
            return StatusCode(500, new { success = false, message = $"An error occurred while saving the request: {ex.Message}" });
        }

        return StatusCode(201, new
        {
            success = true,
            message = "Your request has been submitted successfully. Our team will contact you shortly to confirm availability and booking details.",
            requestId = request.Id
        });
    }
}
