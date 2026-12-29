using System.ComponentModel.DataAnnotations;

namespace MaceioTech.Communication.Requests.Auth
{
    public class RequestResendEmailConfirmation
    {
        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;
    }
}
