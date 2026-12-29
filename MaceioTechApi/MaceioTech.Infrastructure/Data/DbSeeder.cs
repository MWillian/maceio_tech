using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using MaceioTech.Domain.Entities;
using MaceioTech.Domain.Enums;
using MaceioTech.Domain.Repositories;
using MaceioTech.Domain.Security.Cryptography;
using MaceioTech.Domain.ValueObjects;

namespace MaceioTech.Infrastructure.Data;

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
            PhoneNumber: "82999990001",
            Cpf: "52998224725",
            Role: UserRoles.Cliente,
            AccessLevel: AccessLevels.Comum,
            Address: new Address("Rua das Flores", "123", "Centro", "Maceió", "AL", "57020000")),
        new(
            Name: "Cliente Sem CPF Teste",
            Email: "cliente.semcpf@teste.com",
            PhoneNumber: "82999990002",
            Cpf: null,
            Role: UserRoles.Cliente,
            AccessLevel: AccessLevels.Comum,
            Address: null),
        new(
            Name: "Técnico MaceioTech",
            Email: "tecnico@teste.com",
            PhoneNumber: "82999990003",
            Cpf: "11144477735",
            Role: UserRoles.Técnico,
            AccessLevel: AccessLevels.Comum,
            Address: new Address("Av. Fernandes Lima", "1000", "Farol", "Maceió", "AL", "57050000")),
        new(
            Name: "Administrador MaceioTech",
            Email: "admin@teste.com",
            PhoneNumber: "82999990004",
            Cpf: "39053344705",
            Role: UserRoles.Técnico,
            AccessLevel: AccessLevels.Admin,
            Address: new Address("Av. Álvaro Otacílio", "500", "Ponta Verde", "Maceió", "AL", "57035180"))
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
