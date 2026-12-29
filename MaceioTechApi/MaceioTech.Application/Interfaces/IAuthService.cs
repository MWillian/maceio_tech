using MaceioTech.Communication.Requests.Auth;
using MaceioTech.Communication.Requests.Login;
using MaceioTech.Communication.Responses.Login;

namespace MaceioTech.Application.Interfaces
{
    public interface IAuthService
    {
        Task<ResponseLogin> LoginAsync(RequestLogin request);
        Task UpdatePasswordMeAsync(Guid userId, RequestUpdatePassword request);
        Task ConfirmEmailAsync(string token);
        Task ResendEmailConfirmationAsync(string email);
        Task RequestEmailChangeAsync(Guid userId, RequestChangeEmail request);
        Task ConfirmEmailChangeAsync(string token);
        Task ConfirmPasswordChangeAsync(string token);
        Task ForgotPasswordAsync(string email);
        Task LogoutAsync(string cookieToken);
        Task<ResponseLogin> TokenRefresh(string cookieToken);
        Task ResetPasswordAsync(RequestResetPasswordDto request);
    }
}
