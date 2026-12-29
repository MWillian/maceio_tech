using MaceioTech.Communication.Requests.ServiceRequest;
using MaceioTech.Communication.Requests.Payment;
using MaceioTech.Communication.Responses;
using MaceioTech.Communication.Responses.ServiceRequest;
using MaceioTech.Domain.Entities;
using MaceioTech.Domain.ValueObjects;
using System.Net;

namespace MaceioTech.Application.Interfaces
{
    public interface IServiceRequestService
    {
        Task<ResponseUpdateServiceRequest> AcceptServiceRequest(Guid serviceRequestId, Guid technicianId);
        Task<ResponseCreateServiceRequest> CreateServiceRequest(RequestCreateServiceRequest request, Guid userId);
        Task<ResponseUpdateServiceRequest> CancelServiceRequest(Guid serviceRequestId, Guid userId);
        Task<ResponseUpdateServiceRequest> FinishServiceRequest(Guid serviceRequestId, Guid technicianId);
        Task<Communication.Responses.PagedResult<ResponseGetServiceRequest>> GetServiceRequests(
            RequestGetServiceRequests filters,
            Guid userId,
            bool isTechnician,
            bool isQueue);
        Task<ResponseUpdateServiceRequest> RejectServiceRequest(Guid serviceRequestId, Guid technicianId);
        Task<ResponseUpdateServiceRequest> UpdateServiceRequest(Guid serviceRequestId, RequestUpdateServiceRequest request, Guid technicianId);
        Task RegisterPaymentStatusAsync(Guid serviceRequestId, RequestUpdatePaymentStatus request, Guid technicianId);
        Task<ResponseGetServiceRequest> GetServiceRequestById(Guid serviceRequestId, Guid userId, bool isTechnician);
        Task<List<ResponseServiceRequestHistory>> GetTimeServiceRequestTimeline(
            Guid serviceRequestId,
            Guid userId,
            bool isTechnician);
        Task<byte[]> GenerateServiceRequestPdfAsync(Guid serviceRequestId, Guid userId, bool isTechnician);
        Task<byte[]> GenerateReceiptPdfAsync(Guid serviceRequestId, Guid userId, bool isTechnician);
        Task ApproveBudgetAsync(Guid id, Guid userId, string ipAddress, string userAgent);
        Task SendOrderServiceProposalEmailAsync(Guid serviceRequestId, Guid userId, bool isTechnician);
        Task SendOrderServiceReceiptAsync(Guid serviceRequestId, Guid userId, bool isTechnician);
        Task NotifyServiceCompletedAsync(Guid serviceRequestId, Guid technicianId);
    }
}
