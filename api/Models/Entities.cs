using System.ComponentModel.DataAnnotations;
namespace Kinoria.Api.Models;

public class Artwork
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public string ImageUrl { get; set; } = "";
    public decimal? Price { get; set; }
    public int Likes { get; set; }
    public int Dislikes { get; set; }
}

public class Inquiry
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Message { get; set; } = "";
    public string? AttachmentPath { get; set; }
    public bool EmailSent { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class InquiryForm
{
    [Required, StringLength(100)] public string Name { get; set; } = "";
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required, StringLength(2000)] public string Message { get; set; } = "";
    public IFormFile? File { get; set; }
}
