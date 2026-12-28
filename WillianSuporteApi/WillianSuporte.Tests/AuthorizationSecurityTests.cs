using System.Reflection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Moq;
using WillianSuporte.Api.Controllers.MaintanenceServices;
using WillianSuporte.Api.Controllers.ServiceRequest;
using WillianSuporte.Api.Controllers.Usuarios;
using WillianSuporte.Application.Mappers;
using WillianSuporte.Application.Services;
using WillianSuporte.Communication.Requests.User;
using WillianSuporte.Domain.Communication;
using WillianSuporte.Domain.Entities;
using WillianSuporte.Domain.Enums;
using WillianSuporte.Domain.PdfGenerator;
using WillianSuporte.Domain.Repositories;
using WillianSuporte.Exception.ExceptionBase;

namespace WillianSuporte.Tests;

public class AuthorizationSecurityTests
{
    [Fact]
    public void UserMapper_ToUser_AlwaysDefaultsRoleToClienteAndAccessLevelToDefault()
    {
        var request = new RequestRegisterUser
        {
            Name = "Novo Usuário",
            Email = "novo@example.com",
            Password = "Password123!"
        };

        var user = UserMapper.ToUser(request, "hashed-password");

        Assert.Equal(UserRoles.Cliente, user.Role);
        Assert.Equal(AccessLevels.Comum, user.AccessLevel);
    }

    [Fact]
    public async Task ServiceRequestService_UnrelatedCustomer_CannotReadCancelOrApproveOtherUsersRequest()
    {
        var ownerId = Guid.NewGuid();
        var otherUserId = Guid.NewGuid();
        var serviceRequest = CreateServiceRequest(ownerId);

        var serviceRequestRepo = new Mock<IServiceRequestRepository>();
        serviceRequestRepo.Setup(r => r.GetById(serviceRequest.Id)).ReturnsAsync(serviceRequest);

        var service = new ServiceRequestService(
            serviceRequestRepo.Object,
            Mock.Of<IMaintenanceServiceRepository>(),
            Mock.Of<IUserRepository>(),
            Mock.Of<IOrderServiceReportGenerator>(),
            Mock.Of<IReceiptReportGenerator>(),
            Mock.Of<IEmailService>());

        await Assert.ThrowsAsync<NotFoundException>(() =>
            service.GetServiceRequestById(serviceRequest.Id, otherUserId, isTechnician: false));

        await Assert.ThrowsAsync<NotFoundException>(() =>
            service.CancelServiceRequest(serviceRequest.Id, otherUserId));

        await Assert.ThrowsAsync<NotFoundException>(() =>
            service.GetTimeServiceRequestTimeline(serviceRequest.Id, otherUserId, isTechnician: false));

        await Assert.ThrowsAsync<UnauthorizedException>(() =>
            service.ApproveBudgetAsync(serviceRequest.Id, otherUserId, "127.0.0.1", "test-agent"));
    }

    [Fact]
    public void AdminAndTechnicianEndpoints_RequireExplicitPolicies()
    {
        AssertPolicy(typeof(UserController), nameof(UserController.GetUser), "AdminAccess");
        AssertPolicy(typeof(UserController), nameof(UserController.GetUsers), "AdminAccess");
        AssertPolicy(typeof(UserController), nameof(UserController.Deactivate), "AdminAccess");
        AssertPolicy(typeof(UserController), nameof(UserController.Activate), "AdminAccess");

        AssertPolicy(typeof(MaintenanceServicesController), nameof(MaintenanceServicesController.CreateMaintenanceService), "Technician");
        AssertPolicy(typeof(MaintenanceServicesController), nameof(MaintenanceServicesController.DeleteMaintenanceService), "Technician");
        AssertPolicy(typeof(MaintenanceServicesController), nameof(MaintenanceServicesController.UpdateMaintenanceService), "TechnicianOrAdmin");
        AssertPolicy(typeof(MaintenanceServicesController), nameof(MaintenanceServicesController.DeactivateMaintenanceService), "Technician");
        AssertPolicy(typeof(MaintenanceServicesController), nameof(MaintenanceServicesController.ReactivateMaintenanceService), "Technician");

        AssertPolicy(typeof(ServiceRequestController), nameof(ServiceRequestController.GetUnassignedQueue), "Technician");
        AssertPolicy(typeof(ServiceRequestController), nameof(ServiceRequestController.UpdateServiceRequestById), "Technician");
        AssertPolicy(typeof(ServiceRequestController), nameof(ServiceRequestController.AcceptServiceRequest), "Technician");
        AssertPolicy(typeof(ServiceRequestController), nameof(ServiceRequestController.RejectServiceRequest), "Technician");
        AssertPolicy(typeof(ServiceRequestController), nameof(ServiceRequestController.FinishServiceRequest), "Technician");
        AssertPolicy(typeof(ServiceRequestController), nameof(ServiceRequestController.RegisterPaymentStatus), "Technician");
        AssertPolicy(typeof(ServiceRequestController), nameof(ServiceRequestController.SendOrderServiceToClientEmail), "Technician");
        AssertPolicy(typeof(ServiceRequestController), nameof(ServiceRequestController.SendPaymentReceiptToClientEmail), "Technician");
    }

    private static void AssertPolicy(Type controllerType, string methodName, string expectedPolicy)
    {
        var method = controllerType.GetMethod(methodName, BindingFlags.Public | BindingFlags.Instance);
        Assert.NotNull(method);
        var authorize = method!.GetCustomAttribute<AuthorizeAttribute>();
        Assert.NotNull(authorize);
        Assert.Equal(expectedPolicy, authorize!.Policy);
    }

    private static ServiceRequest CreateServiceRequest(Guid ownerId)
    {
        var serviceRequest = new ServiceRequest(
            userId: ownerId,
            equipmentType: (EquipmentType)0,
            brandModel: "Dell Inspiron",
            reportedProblem: "Não liga",
            requiresPickup: false,
            pickupAddress: null);

        serviceRequest.AddItems([
            new ServiceRequestItem(1, "Diagnóstico", MaintenanceServiceCategories.Diagnostico, 100m)
        ]);
        return serviceRequest;
    }
}
