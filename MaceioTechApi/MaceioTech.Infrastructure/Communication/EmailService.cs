using Microsoft.Extensions.Configuration;
using MaceioTech.Domain.Communication;
using MaceioTech.Domain.TemplateRenderer;
using Resend;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace MaceioTech.Infrastructure.Communication
{
    public class EmailService : IEmailService
    {
        private readonly IResend _resend;
        private readonly string _fromEmail;
        private readonly string _contactRecipientEmail;
        private readonly ITemplateRenderer _templateRenderer;
        public EmailService(IConfiguration configuration, ITemplateRenderer templateRenderer)
        {
            var apiKey = configuration["Resend:ApiKey"] ?? throw new ArgumentNullException("Resend:ApiKey não configurada.");
            _fromEmail = configuration["Resend:FromEmail"] ?? "onboarding@resend.dev";
            _contactRecipientEmail = configuration["Support:Email"] ?? _fromEmail;
            _resend = ResendClient.Create(apiKey);
            _templateRenderer = templateRenderer;
        }

        public async Task SendOrderServiceProposalAsync(string toEmail, string customerName, string protocol, string totalValue, byte[] pdfAttachment, string fileName)
        {
            var replacements = new Dictionary<string, string>
            {
                { "CustomerName", customerName },
                { "Protocol", protocol },
                { "TotalValue", totalValue }
            };

            string htmlBody = await _templateRenderer.RenderAsync("order-service-prop", replacements);

            await SendRawEmailAsync(
                toEmail,
                $"Nova Ordem de Serviço Disponível (OS: #{protocol}) - MaceioTech",
                htmlBody,
                pdfAttachment,
                fileName
            );
        }

        public async Task SendOrderServiceReceiptAsync(string toEmail, string customerName, string protocol, string totalValue, byte[] pdfAttachment, string fileName)
        {
            var replacements = new Dictionary<string, string>
            {
                { "CustomerName", customerName },
                { "Protocol", protocol },
                { "TotalValue", totalValue }
            };

            string htmlBody = await _templateRenderer.RenderAsync("order-service-receipt", replacements);

            await SendRawEmailAsync(
                toEmail,
                $"Seu Recibo de Pagamento (OS: #{protocol}) - MaceioTech",
                htmlBody,
                pdfAttachment,
                fileName
            );
        }

        public async Task SendOrderServiceCompletedAsync(string toEmail, string customerName, string protocol, string brandModel, string totalValue)
        {
            var replacements = new Dictionary<string, string>
            {
                { "CustomerName", customerName },
                { "Protocol", protocol },
                { "BrandModel", brandModel },
                { "TotalValue", totalValue }
            };

            string htmlBody = await _templateRenderer.RenderAsync("order-service-completed", replacements);

            await SendRawEmailAsync(
                toEmail,
                $"Serviço Concluído (OS: #{protocol}) - MaceioTech",
                htmlBody
            );
        }

        public async Task SendContactMessageAsync(string senderName, string senderEmail, string? senderPhone, string subject, string message)
        {
            var replacements = new Dictionary<string, string>
            {
                { "SenderName", System.Net.WebUtility.HtmlEncode(senderName) },
                { "SenderEmail", System.Net.WebUtility.HtmlEncode(senderEmail) },
                { "SenderPhone", System.Net.WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(senderPhone) ? "Não informado" : senderPhone) },
                { "Subject", System.Net.WebUtility.HtmlEncode(subject) },
                { "Message", System.Net.WebUtility.HtmlEncode(message) }
            };

            string htmlBody = await _templateRenderer.RenderAsync("contact-message", replacements);

            await SendRawEmailAsync(
                _contactRecipientEmail,
                $"[Contato Portal] {subject}",
                htmlBody
            );
        }

        public async Task SendPasswordResetAsync(string toEmail, string customerName, string confirmationLink)
        {
            var replacements = new Dictionary<string, string>
            {
                { "CustomerName", customerName },
                { "ResetLink", confirmationLink },
            };

            string htmlBody = await _templateRenderer.RenderAsync("reset-password", replacements);

            await SendRawEmailAsync(toEmail, "Recuperação de senha - MaceioTech", htmlBody);
        }

        public async Task SendWelcomeConfirmationAsync(string toEmail, string customerName, string confirmationLink)
        {
            var replacements = new Dictionary<string, string>
            {
                { "CustomerName", customerName },
                { "ConfirmationLink", confirmationLink }
            };

            string htmlBody = await _templateRenderer.RenderAsync("confirm-account", replacements);

            await SendRawEmailAsync(toEmail, "Confirme sua conta - MaceioTech", htmlBody);
        }

        public async Task SendEmailChangeConfirmationAsync(string toEmail, string customerName, string confirmationLink)
        {
            var replacements = new Dictionary<string, string>
            {
                { "CustomerName", customerName },
                { "ConfirmationLink", confirmationLink }
            };

            string htmlBody = await _templateRenderer.RenderAsync("confirm-email-change", replacements);
            await SendRawEmailAsync(toEmail, "Confirme seu novo e-mail - MaceioTech", htmlBody);
        }

        public async Task SendPasswordChangeConfirmationAsync(string toEmail, string customerName, string confirmationLink)
        {
            var replacements = new Dictionary<string, string>
            {
                { "CustomerName", customerName },
                { "ConfirmationLink", confirmationLink }
            };

            string htmlBody = await _templateRenderer.RenderAsync("confirm-password-change", replacements);
            await SendRawEmailAsync(toEmail, "Confirme a alteração de senha - MaceioTech", htmlBody);
        }
        private async Task SendRawEmailAsync(string to, string subject, string htmlBody, byte[]? pdfAttachment = null, string? fileName = null)
        {
            var message = new EmailMessage
            {
                From = $"MaceioTech <{_fromEmail}>",
                To = to,
                Subject = subject,
                HtmlBody = htmlBody
            };
            if (pdfAttachment is not null && fileName is not null)
            {
                message.Attachments = new List<EmailAttachment>
                {
                    new EmailAttachment
                    {
                        Filename = fileName,
                        Content = Convert.ToBase64String(pdfAttachment)
                    }
                };
            }
            await _resend.EmailSendAsync(message);
        }
    }
}
