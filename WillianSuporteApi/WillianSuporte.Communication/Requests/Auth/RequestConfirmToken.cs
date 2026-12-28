using System.ComponentModel.DataAnnotations;

namespace WillianSuporte.Communication.Requests.Auth
{
    public class RequestConfirmToken
    {
        [Required]
        [MaxLength(512)]
        public string Token { get; set; } = string.Empty;
    }
}
