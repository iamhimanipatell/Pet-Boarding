using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace PetBoarding.Api.Models;

public class BoardingSlot
{
    public int Id { get; set; }
    
    public DateTime Date { get; set; }
    
    public int Capacity { get; set; }
    
    public int SlotsBooked { get; set; }

    // Navigation property for Bookings booked in this slot
    [JsonIgnore] // Avoid circular references during serialization
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
