using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using MaceioTech.Domain.CepValidation;
using MaceioTech.Domain.Communication;
using MaceioTech.Domain.PdfGenerator;
using MaceioTech.Domain.Repositories;
using MaceioTech.Domain.Security.Cryptography;
using MaceioTech.Domain.Security.Tokens;
using MaceioTech.Domain.TemplateRenderer;
using MaceioTech.Infrastructure.CepValidation;
using MaceioTech.Infrastructure.Communication;
using MaceioTech.Infrastructure.Data;
using MaceioTech.Infrastructure.PdfGenerator;
using MaceioTech.Infrastructure.Repositories;
using MaceioTech.Infrastructure.Security.Cryptography;
using MaceioTech.Infrastructure.Security.Tokens;
using System.Net.NetworkInformation;

namespace MaceioTech.Infrastructure
{
    public static class DependencyInjectionExtension
    {
        public static void AddInfrastructure(this IServiceCollection services, IConfiguration configuration, string connectionString)
        {
            AddDbConnection(services, connectionString);
            AddCepValidation(services, configuration);
            AddRepositories(services);
            AddPasswordEncrypter(services);
            AddToken(services, configuration);
            AddPdfGenerator(services);
            AddEmail(services);
        }

        private static void AddEmail(IServiceCollection services)
        {
            services.AddScoped<IEmailService, EmailService>();
            services.AddScoped<ITemplateRenderer, TemplateRenderer>();
        }

        private static void AddDbConnection(IServiceCollection services, string connectionString)
        {
            services.AddDbContext<AppDbContext>(options =>
                options.UseNpgsql(connectionString));
        }
        private static void AddRepositories(IServiceCollection services)
        {
            services.AddScoped<IUserRepository, UserRepository>();
            services.AddScoped<IMaintenanceServiceRepository, MaintenanceServiceRepository>();
            services.AddScoped<IServiceRequestRepository, ServiceRequestRepository>();
            services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        }
        private static void AddCepValidation(IServiceCollection services, IConfiguration configuration)
        {
            var baseUrl = configuration["ViaCep:BaseUrl"] ?? "https://viacep.com.br/ws/";

            services.AddHttpClient<ICepValidator, CepValidator>(client =>
            {
                client.BaseAddress = new Uri(baseUrl);
                client.Timeout = TimeSpan.FromSeconds(5);
            });
        }
        private static void AddPasswordEncrypter(IServiceCollection services)
        {
            services.AddScoped<IPasswordEncrypter, Bcrypter>();
        }
        private static void AddToken(IServiceCollection services, IConfiguration configuration)
        {
            var expireTimeMinutes = configuration.GetValue<uint>("Settings:Jwt:ExpireMinutes");
            var signingKey = configuration.GetValue<string>("Settings:Jwt:SigningKey");
            var issuer = configuration.GetValue<string>("Settings:Jwt:Issuer") ?? string.Empty;
            var audience = configuration.GetValue<string>("Settings:Jwt:Audience") ?? string.Empty;
            services.AddScoped<ITokenGenerator>(config => new TokenGenerator(expireTimeMinutes, signingKey!, issuer, audience));
        }
        private static void AddPdfGenerator(IServiceCollection services)
        {
            services.AddScoped<IOrderServiceReportGenerator, OrderServiceReportGenerator>();
            services.AddScoped<IReceiptReportGenerator, ReceiptReportGenerator>();
        }
    }
}
