using System.ComponentModel.DataAnnotations;

namespace WillianSuporte.Communication.Requests.Auth
{
    public class RequestForgotPassword
    {
        [Required(ErrorMessage = "Email inválido.")]
        [EmailAddress(ErrorMessage = "Insira um formato de e-mail válido.")]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;
    }
}
