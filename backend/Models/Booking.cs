using System;
using System.Text.Json.Serialization;

namespace PetBoarding.Api.Models;

public class Booking
{
    public int Id { get; set; }
    
    public int PetId { get; set; }
    
    public int SlotId { get; set; }
    
    public string Status { get; set; } = "Pending"; // e.g., Pending, Confirmed, Cancelled
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [JsonIgnore] // Avoid circular references during serialization
    public Pet Pet { get; set; } = null!;

    [JsonIgnore] // Avoid circular references during serialization
    public BoardingSlot Slot { get; set; } = null!;
}
