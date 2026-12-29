using Moq;
using MaceioTech.Application.Services;
using MaceioTech.Communication.Requests.ServiceRequest;
using MaceioTech.Domain.Communication;
using MaceioTech.Domain.Entities;
using MaceioTech.Domain.Repositories;
using MaceioTech.Domain.PdfGenerator;
using MaceioTech.Exception.ExceptionBase;

namespace MaceioTech.Tests;

public class ServiceRequestCpfTests
{
    [Fact]
    public async Task CreateServiceRequest_WithoutCustomerCpf_IsRejected()
    {
        var userId = Guid.NewGuid();
        var userRepository = new Mock<IUserRepository>();
        var serviceRequestRepository = new Mock<IServiceRequestRepository>();
        userRepository
            .Setup(repository => repository.GetById(userId))
            .ReturnsAsync(new User("Cliente Teste", "cliente@example.com", "password-hash", null, null, 0, 0, null));

        var service = new ServiceRequestService(
            serviceRequestRepository.Object,
            Mock.Of<IMaintenanceServiceRepository>(),
            userRepository.Object,
            Mock.Of<IOrderServiceReportGenerator>(),
            Mock.Of<IReceiptReportGenerator>(),
            Mock.Of<IEmailService>());

        var exception = await Assert.ThrowsAsync<ErrorOnValidationException>(
            () => service.CreateServiceRequest(
                new RequestCreateServiceRequest
                {
                    BrandModel = "Notebook",
                    ReportedProblem = "Não liga"
                },
                userId));

        Assert.Equal(
            "Informe seu CPF no cadastro antes de criar uma solicitação de serviço.",
            Assert.Single(exception.GetErrors()));
        serviceRequestRepository.Verify(
            repository => repository.TryAdd(It.IsAny<ServiceRequest>()),
            Times.Never);
    }
}
