using System.ComponentModel.DataAnnotations;

namespace MaceioTech.Communication.Requests.Contact
{
    public class RequestContact
    {
        [Required(ErrorMessage = "O nome é obrigatório.")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "O nome deve ter entre 2 e 100 caracteres.")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "O e-mail é obrigatório.")]
        [EmailAddress(ErrorMessage = "Informe um e-mail válido.")]
        [StringLength(150, ErrorMessage = "O e-mail deve ter no máximo 150 caracteres.")]
        public string Email { get; set; } = string.Empty;

        [StringLength(20, ErrorMessage = "O telefone deve ter no máximo 20 caracteres.")]
        public string? Phone { get; set; }

        [Required(ErrorMessage = "O assunto é obrigatório.")]
        [StringLength(120, MinimumLength = 3, ErrorMessage = "O assunto deve ter entre 3 e 120 caracteres.")]
        public string Subject { get; set; } = string.Empty;

        [Required(ErrorMessage = "A mensagem é obrigatória.")]
        [StringLength(2000, MinimumLength = 10, ErrorMessage = "A mensagem deve ter entre 10 e 2000 caracteres.")]
        public string Message { get; set; } = string.Empty;
    }
}
