using MaceioTech.Exception.ResouceErrors.UseCaseErrorMessages;
using System.ComponentModel.DataAnnotations;

namespace MaceioTech.Communication.Requests.Auth
{
    public class RequestUpdatePassword
    {
        [Required(ErrorMessage = "Senha atual inválida.")]
        [MaxLength(40)]
        public string CurrentPassword { get; set; } = string.Empty;

        [Required(ErrorMessage = "Nova senha inválida.")]
        [StringLength(40, MinimumLength = 8)]
        public string NewPassword { get; set; } = string.Empty;

        [Required]
        [Compare(nameof(NewPassword), ErrorMessageResourceType = typeof(RegisterUserErrorMessages), ErrorMessageResourceName = "DIFERENT_PASSWORDS")]
        public string ConfirmNewPassword { get; set; } = string.Empty;
    }
}
