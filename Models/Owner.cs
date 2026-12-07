using System.Text.Json.Serialization;

namespace PetBoarding.Api.Models;

public class Owner
{
    public int Id { get; set; }
    
    public string Name { get; set; } = string.Empty;
    
    public string Email { get; set; } = string.Empty;
    
    public string PasswordHash { get; set; } = string.Empty;

    // Navigation property for Pets owned by this Owner
    [JsonIgnore] // Avoid circular references during serialization
    public ICollection<Pet> Pets { get; set; } = new List<Pet>();
}
