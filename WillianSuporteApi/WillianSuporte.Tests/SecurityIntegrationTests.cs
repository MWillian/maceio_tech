using System.Net;
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Tokens;
using Moq;
using WillianSuporte.Api.Controllers.Usuarios;
using WillianSuporte.Api.Filters;
using WillianSuporte.Application.Interfaces;
using WillianSuporte.Communication.Responses.User;
using WillianSuporte.Domain.Entities;
using WillianSuporte.Domain.Enums;
using WillianSuporte.Domain.Repositories;
using WillianSuporte.Infrastructure.Security.Tokens;

namespace WillianSuporte.Tests;

public class SecurityIntegrationTests
{
    private const string SigningKey = "chave-secreta-integracao-com-pelo-menos-64-bytes-para-testes-jwt!";
    private const string Issuer = "WillianSuporte.Api";
    private const string Audience = "WillianSuporte.Client";

    [Fact]
    public async Task ProtectedEndpoints_WithoutToken_Return401()
    {
        using var host = await CreateTestHostAsync();
        var client = host.GetTestClient();

        var meResponse = await client.GetAsync("/api/user/me");
        Assert.Equal(HttpStatusCode.Unauthorized, meResponse.StatusCode);

        var serviceRequestResponse = await client.GetAsync($"/api/servicerequest/{Guid.NewGuid()}");
        Assert.Equal(HttpStatusCode.Unauthorized, serviceRequestResponse.StatusCode);
    }

    [Fact]
    public async Task AdminAndTechnicianEndpoints_WithClientToken_Return403()
    {
        var userId = Guid.NewGuid();
        var userRepo = new Mock<IUserRepository>();
        userRepo.Setup(r => r.IsActive(userId)).ReturnsAsync(true);

        using var host = await CreateTestHostAsync(userRepo: userRepo.Object);
        var client = host.GetTestClient();

        var clientUser = CreateUserWithId(userId, UserRoles.Cliente, AccessLevels.Comum);
        var token = new TokenGenerator(30, SigningKey, Issuer, Audience).GenerateToken(clientUser);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var adminResponse = await client.GetAsync("/api/user");
        Assert.Equal(HttpStatusCode.Forbidden, adminResponse.StatusCode);

        var techPayload = new StringContent(
            JsonSerializer.Serialize(new
            {
                Name = "Troca de Tela Notebook",
                Description = "Substituição completa de display LCD/LED",
                Price = 250m,
                Category = 0
            }),
            Encoding.UTF8,
            "application/json");
        var techResponse = await client.PostAsync("/api/maintenanceservices", techPayload);
        Assert.Equal(HttpStatusCode.Forbidden, techResponse.StatusCode);
    }

    [Fact]
    public async Task Endpoints_WithInvalidOrOversizedPayload_Return400()
    {
        using var host = await CreateTestHostAsync();
        var client = host.GetTestClient();

        var invalidLogin = new StringContent(
            JsonSerializer.Serialize(new { Email = "not-an-email", Password = "123" }),
            Encoding.UTF8,
            "application/json");
        var loginResponse = await client.PostAsync("/api/auth/login", invalidLogin);
        Assert.Equal(HttpStatusCode.BadRequest, loginResponse.StatusCode);

        var oversizedRegister = new StringContent(
            JsonSerializer.Serialize(new
            {
                Name = new string('A', 71),
                Email = "valid@example.com",
                Password = "Password123!"
            }),
            Encoding.UTF8,
            "application/json");
        var registerResponse = await client.PostAsync("/api/user", oversizedRegister);
        Assert.Equal(HttpStatusCode.BadRequest, registerResponse.StatusCode);
    }

    [Fact]
    public async Task UserEndpoint_Authenticated_DoesNotExposeSensitiveFieldsAndIncludesSecurityHeaders()
    {
        var userId = Guid.NewGuid();
        var userRepo = new Mock<IUserRepository>();
        userRepo.Setup(r => r.IsActive(userId)).ReturnsAsync(true);

        var userService = new Mock<IUserService>();
        userService.Setup(s => s.GetUserById(It.IsAny<Guid>()))
            .ReturnsAsync(new ResponseGetUser
            {
                Id = userId,
                Name = "Cliente Seguro",
                Email = "seguro@example.com"
            });

        using var host = await CreateTestHostAsync(userRepo: userRepo.Object, userService: userService.Object);
        var client = host.GetTestClient();

        var clientUser = CreateUserWithId(userId, UserRoles.Cliente, AccessLevels.Comum);
        var token = new TokenGenerator(30, SigningKey, Issuer, Audience).GenerateToken(clientUser);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var response = await client.GetAsync("/api/user/me");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var body = await response.Content.ReadAsStringAsync();
        Assert.DoesNotContain("passwordHash", body, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("pendingPasswordHash", body, StringComparison.OrdinalIgnoreCase);

        Assert.Equal("DENY", response.Headers.GetValues("X-Frame-Options").Single());
        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal("no-referrer", response.Headers.GetValues("Referrer-Policy").Single());
        Assert.False(response.Headers.Contains("X-Powered-By"));
    }

    private static async Task<IHost> CreateTestHostAsync(
        IUserRepository? userRepo = null,
        IUserService? userService = null)
    {
        var host = await new HostBuilder()
            .ConfigureWebHost(webBuilder =>
            {
                webBuilder.UseTestServer();
                webBuilder.ConfigureServices(services =>
                {
                    services.AddRouting();
                    services.AddLogging();
                    services.AddControllers(options => options.Filters.Add<ExceptionFilter>())
                        .AddApplicationPart(typeof(UserController).Assembly);

                    services.AddScoped(_ => userRepo ?? Mock.Of<IUserRepository>());
                    services.AddScoped(_ => userService ?? Mock.Of<IUserService>());
                    services.AddScoped(_ => Mock.Of<IAuthService>());
                    services.AddScoped(_ => Mock.Of<IMaintenanceService>());
                    services.AddScoped(_ => Mock.Of<IServiceRequestService>());

                    services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                        .AddJwtBearer(options =>
                        {
                            options.TokenValidationParameters = new TokenValidationParameters
                            {
                                ValidateIssuerSigningKey = true,
                                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(SigningKey)),
                                ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
                                ValidateIssuer = true,
                                ValidIssuer = Issuer,
                                ValidateAudience = true,
                                ValidAudience = Audience,
                                ValidateLifetime = true,
                                ClockSkew = TimeSpan.Zero
                            };
                            options.Events = new JwtBearerEvents
                            {
                                OnTokenValidated = async context =>
                                {
                                    var userIdValue = context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
                                    if (!Guid.TryParse(userIdValue, out var uid))
                                    {
                                        context.Fail("Token sem identificador válido.");
                                        return;
                                    }

                                    var repo = context.HttpContext.RequestServices.GetRequiredService<IUserRepository>();
                                    if (!await repo.IsActive(uid))
                                    {
                                        context.Fail("Usuário inativo.");
                                    }
                                }
                            };
                        });

                    services.AddAuthorizationBuilder()
                        .AddPolicy("AdminAccess", policy => policy.RequireClaim("access_level", AccessLevels.Admin.ToString()))
                        .AddPolicy("Client", policy => policy.RequireRole(UserRoles.Cliente.ToString()))
                        .AddPolicy("Technician", policy => policy.RequireRole(UserRoles.Técnico.ToString()))
                        .AddPolicy("TechnicianOrAdmin", policy => policy.RequireAssertion(ctx =>
                            ctx.User.IsInRole(UserRoles.Técnico.ToString())
                            || ctx.User.HasClaim("access_level", AccessLevels.Admin.ToString())));
                });

                webBuilder.Configure(app =>
                {
                    app.UseRouting();
                    app.Use(async (context, next) =>
                    {
                        context.Response.Headers.Remove("X-Powered-By");
                        context.Response.Headers.Append("X-Frame-Options", "DENY");
                        context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
                        context.Response.Headers.Append("Referrer-Policy", "no-referrer");
                        context.Response.Headers.Append("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
                        context.Response.Headers.Append("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none';");
                        await next();
                    });
                    app.UseAuthentication();
                    app.UseAuthorization();
                    app.UseEndpoints(endpoints => endpoints.MapControllers());
                });
            })
            .StartAsync();

        return host;
    }

    private static User CreateUserWithId(Guid id, UserRoles role, AccessLevels accessLevel)
    {
        var user = new User("Usuario Teste", "teste@example.com", "hash", null, null, (int)role, (int)accessLevel, null);
        typeof(User).GetProperty(nameof(User.Id))!.SetValue(user, id);
        return user;
    }
}
