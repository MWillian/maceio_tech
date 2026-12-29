using MaceioTech.Communication.Requests.MaintenanceService;
using MaceioTech.Communication.Responses;
using MaceioTech.Communication.Responses.MaintenanceService;

namespace MaceioTech.Application.Interfaces
{
    public interface IMaintenanceService
    {
        Task<ResponseCreateMaintenanceService> CreateMaintenanceService(
            RequestCreateMaintenanceService request,
            Guid changedByUserId);
        Task<ResponseGetMaintenanceService> GetMaintenanceServiceById(int id, bool isTechnician);
        Task<PagedResult<ResponseGetMaintenanceService>> GetMaintenanceServices(MaintenanceServiceFilters filters, bool isTechnician);
        Task<ResponseUpdateMaintenanceService> UpdateMaintenanceService(
            int id,
            RequestUpdateMaintenanceService request,
            Guid changedByUserId);
        Task DeactivateMaintenanceService(int id, Guid changedByUserId);
        Task DeleteMaintenanceService(int id, Guid changedByUserId);
        Task Reactivate(int id, Guid changedByUserId);
    }
}
