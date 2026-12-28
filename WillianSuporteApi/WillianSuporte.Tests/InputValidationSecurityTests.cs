using System.ComponentModel.DataAnnotations;
using System.Net;
using Moq;
using Moq.Protected;
using WillianSuporte.Communication.Requests.Auth;
using WillianSuporte.Communication.Requests.Login;
using WillianSuporte.Communication.Requests.ServiceRequest;
using WillianSuporte.Communication.Requests.User;
using WillianSuporte.Domain.Enums;
using WillianSuporte.Infrastructure.CepValidation;

namespace WillianSuporte.Tests;

public class InputValidationSecurityTests
{
    [Fact]
    public void RequestDtos_RejectOversizedStringsAndLists()
    {
        var login = new RequestLogin
        {
            Email = new string('a', 145) + "@test.com",
            Password = "Password123!"
        };
        Assert.False(Validate(login));

        var confirmToken = new RequestConfirmToken
        {
            Token = new string('x', 513)
        };
        Assert.False(Validate(confirmToken));

        var createServiceRequest = new RequestCreateServiceRequest
        {
            ServiceId = 1,
            EquipmentType = (EquipmentType)0,
            BrandModel = "Dell",
            ReportedProblem = new string('p', 1001)
        };
        Assert.False(Validate(createServiceRequest));

        var updateServiceRequest = new RequestUpdateServiceRequest
        {
            TechnicalDiagnosis = "Diagnostico",
            ServiceIds = Enumerable.Range(1, 51).ToList()
        };
        Assert.False(Validate(updateServiceRequest));

        var userFilters = new UserFilters
        {
            SortBy = new string('s', 31)
        };
        Assert.False(Validate(userFilters));

        var shortResetPassword = new RequestResetPasswordDto
        {
            Token = "token-valido",
            NewPassword = "1234567"
        };
        Assert.False(Validate(shortResetPassword));
    }

    [Fact]
    public async Task CepValidator_RejectsSsrfOrPathTraversalPayloadsWithoutCallingHttpClient()
    {
        var handlerMock = new Mock<HttpMessageHandler>();
        var httpClient = new HttpClient(handlerMock.Object)
        {
            BaseAddress = new Uri("https://viacep.com.br/ws/")
        };
        var validator = new CepValidator(httpClient);

        Assert.False(await validator.IsValidCepAsync("../../etc/passwd"));
        Assert.False(await validator.IsValidCepAsync("https://169.254.169.254/latest/meta-data/"));
        Assert.False(await validator.IsValidCepAsync("1234567"));

        handlerMock.Protected().Verify(
            "SendAsync",
            Times.Never(),
            ItExpr.IsAny<HttpRequestMessage>(),
            ItExpr.IsAny<CancellationToken>());
    }

    private static bool Validate(object model)
    {
        var context = new ValidationContext(model);
        var results = new List<ValidationResult>();
        return Validator.TryValidateObject(model, context, results, validateAllProperties: true);
    }
}
