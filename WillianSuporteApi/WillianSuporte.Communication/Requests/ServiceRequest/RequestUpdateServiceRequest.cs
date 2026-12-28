using System.ComponentModel.DataAnnotations;

namespace WillianSuporte.Communication.Requests.ServiceRequest
{
    public class RequestUpdateServiceRequest
    {
        [MaxLength(1000, ErrorMessage = "O diagnóstico técnico deve ter no máximo 1000 caracteres.")]
        public string? TechnicalDiagnosis { get; set; }
        [Range(0, double.MaxValue, ErrorMessage = "Valor de peças não pode ser negativo.")]
        public decimal? PartsCost { get; set; }

        [MaxLength(50)]
        public List<int> ServiceIds { get; set; } = [];
    }
}
