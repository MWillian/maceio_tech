using System.ComponentModel.DataAnnotations;
using MaceioTech.Application.Services;
using MaceioTech.Communication.Requests.Contact;
using MaceioTech.Communication.Requests.MaintenanceService;
using MaceioTech.Domain.Communication;
using MaceioTech.Domain.Entities;
using MaceioTech.Domain.Enums;
using MaceioTech.Domain.Repositories;
using Moq;
using DomainPagedResult = MaceioTech.Domain.Entities.PagedResult<MaceioTech.Domain.Entities.MaintenanceService>;
using DomainMaintenanceService = MaceioTech.Domain.Entities.MaintenanceService;
using DomainFilters = MaceioTech.Domain.Repositories.Filters.MaintenanceServiceFilters;
using AppMaintenanceService = MaceioTech.Application.Services.MaintenanceService;

namespace MaceioTech.Tests;

public class PublicCatalogAndContactTests
{
    [Fact]
    public async Task GetMaintenanceServices_PublicVisitor_ForcesIsActiveTrue()
    {
        DomainFilters? capturedFilters = null;
        var repository = new Mock<IMaintenanceServiceRepository>();
        repository
            .Setup(r => r.GetAll(It.IsAny<DomainFilters>()))
            .Callback<DomainFilters>(f => capturedFilters = f)
            .ReturnsAsync(new DomainPagedResult(
                [
                    new DomainMaintenanceService(
                        "Limpeza Completa",
                        "Limpeza interna e troca de pasta térmica.",
                        120m,
                        MaintenanceServiceCategories.ManutencaoPreventiva)
                ],
                1,
                1,
                10));

        var service = new AppMaintenanceService(repository.Object);
        var result = await service.GetMaintenanceServices(
            new MaintenanceServiceFilters { IsActive = false, Page = 1, PageSize = 10 },
            isTechnician: false);

        Assert.NotNull(capturedFilters);
        Assert.True(capturedFilters!.IsActive);
        Assert.Single(result.Items);
        Assert.True(result.Items[0].IsActive);
    }

    [Fact]
    public async Task SendContactAsync_TrimsFieldsAndCallsEmailService()
    {
        var emailService = new Mock<IEmailService>();
        var service = new ContactService(emailService.Object);

        await service.SendContactAsync(new RequestContact
        {
            Name = "  João Silva  ",
            Email = "  joao@example.com  ",
            Phone = "  (82) 99999-0000  ",
            Subject = "  Notebook não liga  ",
            Message = "  Preciso de orçamento para reparo na placa.  "
        });

        emailService.Verify(
            e => e.SendContactMessageAsync(
                "João Silva",
                "joao@example.com",
                "(82) 99999-0000",
                "Notebook não liga",
                "Preciso de orçamento para reparo na placa."),
            Times.Once);
    }

    [Fact]
    public void RequestContact_InvalidFields_FailsValidation()
    {
        var invalidRequest = new RequestContact
        {
            Name = "A",
            Email = "email-invalido",
            Subject = "Oi",
            Message = "Curta"
        };

        var results = new List<ValidationResult>();
        var isValid = Validator.TryValidateObject(
            invalidRequest,
            new ValidationContext(invalidRequest),
            results,
            validateAllProperties: true);

        Assert.False(isValid);
        Assert.True(results.Count >= 4);
    }
}
