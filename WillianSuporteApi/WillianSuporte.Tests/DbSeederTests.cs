using Moq;
using WillianSuporte.Domain.Entities;
using WillianSuporte.Domain.Enums;
using WillianSuporte.Domain.Repositories;
using WillianSuporte.Domain.Security.Cryptography;
using WillianSuporte.Infrastructure.Data;

namespace WillianSuporte.Tests;

public class DbSeederTests
{
    [Fact]
    public async Task SeedUsersAsync_WhenEmpty_CreatesAllFourConfirmedTestUsers()
    {
        var addedUsers = new List<User>();
        var userRepository = new Mock<IUserRepository>();
        userRepository.Setup(r => r.GetByEmail(It.IsAny<string>())).ReturnsAsync((User?)null);
        userRepository
            .Setup(r => r.Add(It.IsAny<User>()))
            .Callback<User>(u => addedUsers.Add(u))
            .Returns(Task.CompletedTask);

        var passwordEncrypter = new Mock<IPasswordEncrypter>();
        passwordEncrypter.Setup(e => e.Encrypt("Teste@123")).Returns("hashed-password");

        var created = await DbSeeder.SeedUsersAsync(userRepository.Object, passwordEncrypter.Object);

        Assert.Equal(4, created);
        Assert.Equal(4, addedUsers.Count);
        Assert.All(addedUsers, u =>
        {
            Assert.True(u.IsEmailConfirmed);
            Assert.True(u.IsActive);
            Assert.Equal("hashed-password", u.PasswordHash);
        });

        var clientWithCpf = Assert.Single(addedUsers, u => u.Email == "cliente@teste.com");
        Assert.Equal(UserRoles.Cliente, clientWithCpf.Role);
        Assert.Equal(AccessLevels.Comum, clientWithCpf.AccessLevel);
        Assert.Equal("52998224725", clientWithCpf.CPF?.Number);

        var clientWithoutCpf = Assert.Single(addedUsers, u => u.Email == "cliente.semcpf@teste.com");
        Assert.Null(clientWithoutCpf.CPF);

        var tech = Assert.Single(addedUsers, u => u.Email == "tecnico@teste.com");
        Assert.Equal(UserRoles.Técnico, tech.Role);
        Assert.Equal(AccessLevels.Comum, tech.AccessLevel);

        var admin = Assert.Single(addedUsers, u => u.Email == "admin@teste.com");
        Assert.Equal(UserRoles.Técnico, admin.Role);
        Assert.Equal(AccessLevels.Admin, admin.AccessLevel);
    }

    [Fact]
    public async Task SeedUsersAsync_IsIdempotent_SkipsExistingUsers()
    {
        var existingClient = new User("Cliente Existente", "cliente@teste.com", "hash", null, null, 0, 0, null);
        var userRepository = new Mock<IUserRepository>();
        userRepository.Setup(r => r.GetByEmail("cliente@teste.com")).ReturnsAsync(existingClient);
        userRepository.Setup(r => r.GetByEmail(It.Is<string>(e => e != "cliente@teste.com")))
            .ReturnsAsync((User?)null);
        userRepository.Setup(r => r.Add(It.IsAny<User>())).Returns(Task.CompletedTask);

        var passwordEncrypter = new Mock<IPasswordEncrypter>();
        passwordEncrypter.Setup(e => e.Encrypt(It.IsAny<string>())).Returns("hashed-password");

        var created = await DbSeeder.SeedUsersAsync(userRepository.Object, passwordEncrypter.Object);

        Assert.Equal(3, created);
        userRepository.Verify(r => r.Add(It.Is<User>(u => u.Email == "cliente@teste.com")), Times.Never);
        userRepository.Verify(r => r.Add(It.IsAny<User>()), Times.Exactly(3));
    }
}
