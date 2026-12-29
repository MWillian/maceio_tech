using MaceioTech.Communication.Requests.Contact;

namespace MaceioTech.Application.Interfaces
{
    public interface IContactService
    {
        Task SendContactAsync(RequestContact request);
    }
}
