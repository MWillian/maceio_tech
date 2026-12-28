using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Logging;
using Moq;
using WillianSuporte.Api.Filters;
using WillianSuporte.Communication.Responses;
using WillianSuporte.Exception.ResouceErrors;

namespace WillianSuporte.Tests;

public class HeadersAndExceptionSecurityTests
{
    [Fact]
    public void ExceptionFilter_UnknownException_DoesNotLeakInternalDetailsOrStackTrace()
    {
        var filter = new ExceptionFilter(Mock.Of<ILogger<ExceptionFilter>>());
        var httpContext = new DefaultHttpContext();
        var actionContext = new ActionContext(httpContext, new RouteData(), new ActionDescriptor());
        var exceptionContext = new ExceptionContext(actionContext, [])
        {
            Exception = new InvalidOperationException("Host=prod-db;Password=super-secret-password; error")
        };

        filter.OnException(exceptionContext);

        Assert.Equal(StatusCodes.Status500InternalServerError, httpContext.Response.StatusCode);
        var result = Assert.IsType<ObjectResult>(exceptionContext.Result);
        var response = Assert.IsType<ResponseError>(result.Value);
        var errorMessage = Assert.Single(response.ErrorsMessages);
        Assert.Equal(ResourceErrorMessages.INTERNAL_ERROR, errorMessage);
        Assert.DoesNotContain("super-secret-password", errorMessage);
        Assert.DoesNotContain("prod-db", errorMessage);
    }
}
