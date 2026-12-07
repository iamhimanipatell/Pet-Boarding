using System.Text.Json.Serialization;

namespace PetBoarding.Api.Models;

public class Pet
{
    public int Id { get; set; }
    
    public string Name { get; set; } = string.Empty;
    
    public string Breed { get; set; } = string.Empty;
    
    public int Age { get; set; }
    
    public int OwnerId { get; set; }

    // Navigation property for Owner
    [JsonIgnore] // Avoid circular references during serialization
    public Owner Owner { get; set; } = null!;

    // Navigation property for Bookings of this Pet
    [JsonIgnore] // Avoid circular references during serialization
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
