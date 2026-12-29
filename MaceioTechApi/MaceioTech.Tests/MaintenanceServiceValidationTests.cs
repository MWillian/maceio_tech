using System.ComponentModel.DataAnnotations;
using MaceioTech.Communication.Requests.MaintenanceService;
using MaceioTech.Domain.Enums;
using MaintenanceServiceEntity = MaceioTech.Domain.Entities.MaintenanceService;

namespace MaceioTech.Tests;

public class MaintenanceServiceValidationTests
{
    [Fact]
    public void TenCharacterServiceName_IsAcceptedByRequestAndDomain()
    {
        var request = new RequestCreateMaintenanceService
        {
            Name = "Servico123",
            Description = "Descricao valida",
            Price = 100,
            Category = MaintenanceServiceCategories.ManutencaoPreventiva
        };
        var validationResults = new List<ValidationResult>();

        var isValid = Validator.TryValidateObject(
            request,
            new ValidationContext(request),
            validationResults,
            validateAllProperties: true);

        Assert.True(isValid);
        var service = new MaintenanceServiceEntity(
            request.Name,
            request.Description,
            request.Price,
            request.Category);
        Assert.Equal(request.Name, service.Name);
    }
}
