using System;

namespace PetBoarding.Api.DTOs;

public class AvailableSlotResponseDto
{
    public DateTime Date { get; set; }
    public int Capacity { get; set; }
    public int SlotsBooked { get; set; }
    public int RemainingSlots { get; set; }
    public bool IsAvailable { get; set; }
}
