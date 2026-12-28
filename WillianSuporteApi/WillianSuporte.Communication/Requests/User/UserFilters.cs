using System.ComponentModel.DataAnnotations;

namespace WillianSuporte.Communication.Requests.User
{
    public class UserFilters
    {
        [MaxLength(70)]
        public string? Name { get; set; }
        [MaxLength(150)]
        public string? Email { get; set; }
        public bool? IsActive { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        [MaxLength(30)]
        public string? SortBy { get; set; } = "name";
        [MaxLength(30)]
        public string? SortDirection { get; set; } = "asc";
    }
}
