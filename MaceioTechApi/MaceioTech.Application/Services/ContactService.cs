using MaceioTech.Application.Interfaces;
using MaceioTech.Communication.Requests.Contact;
using MaceioTech.Domain.Communication;

namespace MaceioTech.Application.Services
{
    public class ContactService : IContactService
    {
        private readonly IEmailService _emailService;

        public ContactService(IEmailService emailService)
        {
            _emailService = emailService;
        }

        public async Task SendContactAsync(RequestContact request)
        {
            await _emailService.SendContactMessageAsync(
                request.Name.Trim(),
                request.Email.Trim(),
                string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
                request.Subject.Trim(),
                request.Message.Trim());
        }
    }
}
