using Microsoft.EntityFrameworkCore;
using PetBoarding.Api.Models;

namespace PetBoarding.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    // Keep existing tables for database migration history safety
    public DbSet<Owner> Owners { get; set; }
    public DbSet<Pet> Pets { get; set; }
    public DbSet<Booking> Bookings { get; set; }

    // Retained core table
    public DbSet<BoardingSlot> BoardingSlots { get; set; }

    // New architecture tables
    public DbSet<Admin> Admins { get; set; }
    public DbSet<BookingRequest> BookingRequests { get; set; }
    public DbSet<Review> Reviews { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Keep existing relationships to preserve migration path
        modelBuilder.Entity<Pet>()
            .HasOne(p => p.Owner)
            .WithMany(o => o.Pets)
            .HasForeignKey(p => p.OwnerId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Booking>()
            .HasOne(b => b.Pet)
            .WithMany(p => p.Bookings)
            .HasForeignKey(b => b.PetId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Booking>()
            .HasOne(b => b.Slot)
            .WithMany(s => s.Bookings)
            .HasForeignKey(b => b.SlotId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Owner>()
            .HasIndex(o => o.Email)
            .IsUnique();

        modelBuilder.Entity<BoardingSlot>()
            .HasIndex(s => s.Date)
            .IsUnique();

        // Configure Admin unique index
        modelBuilder.Entity<Admin>()
            .HasIndex(a => a.Email)
            .IsUnique();

        // Optional: Fluent API configuration for BookingRequest index or behavior if needed
        modelBuilder.Entity<BookingRequest>()
            .Property(br => br.Status)
            .HasDefaultValue("Pending");

        // Configure Review properties and relationship
        modelBuilder.Entity<Review>()
            .Property(r => r.Status)
            .HasDefaultValue("Pending");

        modelBuilder.Entity<Review>()
            .HasOne(r => r.ReviewedByAdmin)
            .WithMany()
            .HasForeignKey(r => r.ReviewedByAdminId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
