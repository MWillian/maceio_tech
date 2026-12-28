using System.ComponentModel.DataAnnotations;
using WillianSuporte.Domain.Enums;

namespace WillianSuporte.Communication.Requests.MaintenanceService
{
    public class MaintenanceServiceFilters
    {
        [MaxLength(100)]
        public string? Name { get; set; }
        public decimal? Price { get; set; }
        public bool? IsActive { get; set; }
        public MaintenanceServiceCategories? Category { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        [MaxLength(30)]
        public string? SortBy { get; set; } = "name";
        [MaxLength(30)]
        public string? SortDirection { get; set; } = "asc";
    }
}
