using Kinoria.Api.Data;
using Kinoria.Api.Services;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.EntityFrameworkCore;

var b = WebApplication.CreateBuilder(args);
b.Services.AddControllers();
b.Services.AddDbContext<AppDb>(o => o.UseSqlite(b.Configuration.GetConnectionString("Default")));
b.Services.Configure<SmtpOptions>(b.Configuration.GetSection("Smtp"));
b.Services.AddScoped<IEmailService, EmailService>();
b.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));
b.Services.Configure<FormOptions>(o => o.MultipartBodyLengthLimit = 10_000_000);

var app = b.Build();
using (var s = app.Services.CreateScope())
{
    var db = s.ServiceProvider.GetRequiredService<AppDb>();
    db.Database.EnsureCreated();

    var peony = db.Artworks.Find(1);
    if (peony?.ImageUrl is "assets/art1.jpg" or "assets/sample-peony.svg")
    {
        peony.Title = "Peacock in Jewel Tones";
        peony.Description = "Framed Kinusaiga art with layered fabric and peacock detail";
        peony.ImageUrl = "assets/sample1.jpeg";
    }

    var garden = db.Artworks.Find(2);
    if (garden?.ImageUrl is "assets/art2.jpg" or "assets/sample-garden.svg")
    {
        garden.Title = "Elephant & Lotus";
        garden.Description = "Handcrafted framed textile art with lotus blossoms";
        garden.ImageUrl = "assets/sample2.jpeg";
    }

    if (db.Artworks.Find(3) is null)
    {
        db.Artworks.Add(new Kinoria.Api.Models.Artwork
        {
            Id = 3,
            Title = "Wildflower Reverie",
            Description = "A botanical study in layered petals, soft linen and warm autumn color.",
            ImageUrl = "assets/wildflower-reverie.svg"
        });
    }

    if (db.Artworks.Find(4) is null)
    {
        db.Artworks.Add(new Kinoria.Api.Models.Artwork
        {
            Id = 4,
            Title = "Moonlit Heron",
            Description = "A quiet evening scene in deep indigo, sage and carefully placed fabric shapes.",
            ImageUrl = "assets/moonlit-heron.svg"
        });
    }

    if (db.Artworks.Find(5) is null)
    {
        db.Artworks.Add(new Kinoria.Api.Models.Artwork
        {
            Id = 5,
            Title = "Poppy in Terracotta",
            Description = "A bold poppy composition in soft clay, cream and sage fabric.",
            ImageUrl = "assets/poppy-terracotta.svg"
        });
    }

    if (db.Artworks.Find(6) is null)
    {
        db.Artworks.Add(new Kinoria.Api.Models.Artwork
        {
            Id = 6,
            Title = "Finch Among Leaves",
            Description = "A quiet songbird framed by layered indigo and moss-green leaves.",
            ImageUrl = "assets/finch-among-leaves.svg"
        });
    }

    db.SaveChanges();
}
app.UseStaticFiles();
app.UseCors();
app.MapControllers();
app.Run();
