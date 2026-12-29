using MaceioTech.Communication.Requests.User;
using MaceioTech.Communication.Responses;
using MaceioTech.Communication.Responses.User;

namespace MaceioTech.Application.Interfaces
{
    public interface IUserService
    {
        Task<ResponseUpdateUser> UpdateUser(Guid id, RequestUpdateUser request);
        Task<ResponseRegisterUser> RegisterUser(RequestRegisterUser request);
        Task<PagedResult<ResponseGetUser>> GetUserList(UserFilters filters);
        Task DeactivateUser(Guid id);
        Task ActivateUser(Guid id);
        Task<ResponseGetUser> GetUserById(Guid id);
    }
}
