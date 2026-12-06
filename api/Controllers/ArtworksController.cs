using Kinoria.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace Kinoria.Api.Controllers;

[ApiController, Route("api/artworks")]
public class ArtworksController(AppDb db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> Get() =>
        Ok(await db.Artworks.AsNoTracking().OrderBy(a => a.Id).ToListAsync());

    [HttpPost("{id}/like")] public Task<IActionResult> Like(int id) => React(id, true);
    [HttpPost("{id}/dislike")] public Task<IActionResult> Dislike(int id) => React(id, false);

    async Task<IActionResult> React(int id, bool like)
    {
        var a = await db.Artworks.FindAsync(id);
        if (a == null) return NotFound();
        if (like) a.Likes++; else a.Dislikes++;
        await db.SaveChangesAsync();
        return Ok(new { a.Likes, a.Dislikes });
    }
}
