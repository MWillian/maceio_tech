using System.ComponentModel.DataAnnotations;

namespace WillianSuporte.Communication.Requests.Auth
{
    public class RequestResetPasswordDto
    {
        [Required(ErrorMessage = "O token de segurança é obrigatório.")]
        [MaxLength(512)]
        public string Token { get; set; } = string.Empty;

        [Required(ErrorMessage = "A nova senha é obrigatória.")]
        [MinLength(8, ErrorMessage = "A nova senha deve ter no mínimo 8 caracteres.")]
        [MaxLength(40, ErrorMessage = "A nova senha deve ter no máximo 40 caracteres.")]
        public string NewPassword { get; set; } = string.Empty;
    }
}
