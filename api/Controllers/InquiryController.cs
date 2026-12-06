using Kinoria.Api.Data;
using Kinoria.Api.Models;
using Kinoria.Api.Services;
using Microsoft.AspNetCore.Mvc;
namespace Kinoria.Api.Controllers;

[ApiController, Route("api/inquiry")]
public class InquiryController(AppDb db, IEmailService mail, IWebHostEnvironment env, ILogger<InquiryController> log) : ControllerBase
{
    static readonly string[] Ext = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];

    [HttpPost, Consumes("multipart/form-data"), RequestSizeLimit(10_000_000)]
    public async Task<IActionResult> Post([FromForm] InquiryForm f)
    {
        string? path = null;
        if (f.File is { Length: > 0 })
        {
            var ext = Path.GetExtension(f.File.FileName).ToLowerInvariant();
            if (!Ext.Contains(ext)) return BadRequest("Unsupported file type.");
            var dir = Path.Combine(env.ContentRootPath, "uploads");
            Directory.CreateDirectory(dir);
            path = Path.Combine(dir, $"{Guid.NewGuid()}{ext}");
            await using var fs = System.IO.File.Create(path);
            await f.File.CopyToAsync(fs);
        }
        var inq = new Inquiry { Name = f.Name, Email = f.Email, Message = f.Message, AttachmentPath = path };
        db.Inquiries.Add(inq);
        await db.SaveChangesAsync(); // DB log first: never lose a lead
        try { await mail.SendAsync(inq, path); inq.EmailSent = true; await db.SaveChangesAsync(); }
        catch (Exception e) { log.LogError(e, "Email failed for inquiry {Id}", inq.Id); }
        return Ok(new { inq.Id, inq.EmailSent });
    }
}
