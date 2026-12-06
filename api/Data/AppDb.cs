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
            new Artwork { Id = 2, Title = "Elephant & Lotus", Description = "Handcrafted framed textile art with lotus blossoms", ImageUrl = "assets/sample2.jpeg" },
            new Artwork { Id = 3, Title = "Wildflower Reverie", Description = "A botanical study in layered petals, soft linen and warm autumn color.", ImageUrl = "assets/wildflower-reverie.svg" },
            new Artwork { Id = 4, Title = "Moonlit Heron", Description = "A quiet evening scene in deep indigo, sage and carefully placed fabric shapes.", ImageUrl = "assets/moonlit-heron.svg" },
            new Artwork { Id = 5, Title = "Poppy in Terracotta", Description = "A bold poppy composition in soft clay, cream and sage fabric.", ImageUrl = "assets/poppy-terracotta.svg" },
            new Artwork { Id = 6, Title = "Finch Among Leaves", Description = "A quiet songbird framed by layered indigo and moss-green leaves.", ImageUrl = "assets/finch-among-leaves.svg" });
}
