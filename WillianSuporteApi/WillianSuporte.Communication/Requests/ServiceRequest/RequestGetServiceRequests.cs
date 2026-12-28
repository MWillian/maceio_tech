using System.ComponentModel.DataAnnotations;
using WillianSuporte.Domain.Enums;

namespace WillianSuporte.Communication.Requests.ServiceRequest
{
    public class RequestGetServiceRequests
    {
        public ServiceRequestStatus? Status { get; set; }
        public DateTime? CreatedAt { get; set; }
        [MaxLength(50)]
        public string? Protocol { get; set; }
        public EquipmentType? EquipmentType { get; set; }
        public decimal? PartsCost { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        [MaxLength(30)]
        public string? SortBy { get; set; } = "createdAt";
        [MaxLength(30)]
        public string? SortDirection { get; set; } = "desc";
    }
}
