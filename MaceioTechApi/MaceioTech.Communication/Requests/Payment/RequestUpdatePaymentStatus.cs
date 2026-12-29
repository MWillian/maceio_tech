using System.ComponentModel.DataAnnotations;
using MaceioTech.Domain.Enums;

namespace MaceioTech.Communication.Requests.Payment
{
    public class RequestUpdatePaymentStatus
    {
        [Required(ErrorMessage = "Informe se a solicitação foi paga.")]
        public bool? IsPaid { get; set; }

        public PaymentMethod? PaymentMethod { get; set; }
    }
}
