using Kinoria.Api.Models;
using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;
namespace Kinoria.Api.Services;

public class SmtpOptions { public string Host { get; set; } = "smtp.gmail.com"; public int Port { get; set; } = 587; public string User { get; set; } = ""; public string Password { get; set; } = ""; public string To { get; set; } = ""; }
public interface IEmailService { Task SendAsync(Inquiry i, string? filePath); }

public class EmailService(IOptions<SmtpOptions> opt) : IEmailService
{
    public async Task SendAsync(Inquiry i, string? filePath)
    {
        var o = opt.Value;
        var m = new MimeMessage();
        m.From.Add(MailboxAddress.Parse(o.User));
        m.To.Add(MailboxAddress.Parse(o.To));
        m.ReplyTo.Add(new MailboxAddress(i.Name, i.Email));
        m.Subject = $"New Kinoria inquiry from {i.Name}";
        var body = new BodyBuilder { TextBody = $"Name: {i.Name}\nEmail: {i.Email}\n\n{i.Message}" };
        if (filePath != null) body.Attachments.Add(filePath);
        m.Body = body.ToMessageBody();
        using var c = new SmtpClient();
        await c.ConnectAsync(o.Host, o.Port, SecureSocketOptions.StartTls);
        await c.AuthenticateAsync(o.User, o.Password);
        await c.SendAsync(m);
        await c.DisconnectAsync(true);
    }
}
