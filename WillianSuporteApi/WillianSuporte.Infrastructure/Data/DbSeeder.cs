using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using WillianSuporte.Domain.Entities;
using WillianSuporte.Domain.Enums;
using WillianSuporte.Domain.Repositories;
using WillianSuporte.Domain.Security.Cryptography;
using WillianSuporte.Domain.ValueObjects;

namespace WillianSuporte.Infrastructure.Data;

public static class DbSeeder
{
    private const string DefaultDevPassword = "Teste@123";

    private sealed record SeedUserSpec(
        string Name,
        string Email,
        string PhoneNumber,
        string? Cpf,
        UserRoles Role,
        AccessLevels AccessLevel,
        Address? Address);

    private static readonly SeedUserSpec[] DefaultSeedUsers =
    [
        new(
            Name: "Cliente Teste Completo",
            Email: "cliente@teste.com",
            PhoneNumber: "11999990001",
            Cpf: "52998224725",
            Role: UserRoles.Cliente,
            AccessLevel: AccessLevels.Comum,
            Address: new Address("Rua das Flores", "123", "Centro", "São Paulo", "SP", "01001000")),
        new(
            Name: "Cliente Sem CPF Teste",
            Email: "cliente.semcpf@teste.com",
            PhoneNumber: "11999990002",
            Cpf: null,
            Role: UserRoles.Cliente,
            AccessLevel: AccessLevels.Comum,
            Address: null),
        new(
            Name: "Técnico Teste Suporte",
            Email: "tecnico@teste.com",
            PhoneNumber: "11999990003",
            Cpf: "11144477735",
            Role: UserRoles.Técnico,
            AccessLevel: AccessLevels.Comum,
            Address: new Address("Av. Paulista", "1000", "Bela Vista", "São Paulo", "SP", "01310100")),
        new(
            Name: "Administrador Teste",
            Email: "admin@teste.com",
            PhoneNumber: "11999990004",
            Cpf: "39053344705",
            Role: UserRoles.Técnico,
            AccessLevel: AccessLevels.Admin,
            Address: new Address("Av. Brasil", "500", "Jardins", "São Paulo", "SP", "01430000"))
    ];

    public static async Task SeedDevelopmentUsersAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        var userRepository = scope.ServiceProvider.GetRequiredService<IUserRepository>();
        var passwordEncrypter = scope.ServiceProvider.GetRequiredService<IPasswordEncrypter>();
        var logger = scope.ServiceProvider.GetService<ILoggerFactory>()?.CreateLogger("DbSeeder");

        var createdCount = await SeedUsersAsync(userRepository, passwordEncrypter);
        if (createdCount > 0)
        {
            logger?.LogInformation("Seed de desenvolvimento concluído: {Count} usuário(s) criado(s).", createdCount);
        }
    }

    public static async Task<int> SeedUsersAsync(
        IUserRepository userRepository,
        IPasswordEncrypter passwordEncrypter)
    {
        var createdCount = 0;

        foreach (var spec in DefaultSeedUsers)
        {
            var existing = await userRepository.GetByEmail(spec.Email);
            if (existing is not null)
            {
                continue;
            }

            var passwordHash = passwordEncrypter.Encrypt(DefaultDevPassword);
            var user = new User(
                spec.Name,
                spec.Email,
                passwordHash,
                spec.PhoneNumber,
                spec.Cpf,
                (int)spec.Role,
                (int)spec.AccessLevel,
                spec.Address);
            user.ConfirmEmail();

            await userRepository.Add(user);
            createdCount++;
        }

        return createdCount;
    }
}
