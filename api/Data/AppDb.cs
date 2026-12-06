using Kinoria.Api.Models;
using Microsoft.EntityFrameworkCore;
namespace Kinoria.Api.Data;

public class AppDb(DbContextOptions<AppDb> o) : DbContext(o)
{
    public DbSet<Artwork> Artworks => Set<Artwork>();
    public DbSet<Inquiry> Inquiries => Set<Inquiry>();
    protected override void OnModelCreating(ModelBuilder m) =>
        m.Entity<Artwork>().HasData(
            new Artwork { Id = 1, Title = "Peacock in Jewel Tones", Description = "Framed Kinusaiga art with layered fabric and peacock detail", ImageUrl = "assets/sample1.jpeg" },
            new Artwork { Id = 2, Title = "Elephant & Lotus", Description = "Handcrafted framed textile art with lotus blossoms", ImageUrl = "assets/sample2.jpeg" });
}
