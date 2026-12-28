using System.IdentityModel.Tokens.Jwt;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using WillianSuporte.Domain.Entities;
using WillianSuporte.Infrastructure.Security.Cryptography;
using WillianSuporte.Infrastructure.Security.Tokens;

namespace WillianSuporte.Tests;

public class TokenAndPasswordSecurityTests
{
    private const string SigningKey = "chave-secreta-de-teste-com-pelo-menos-64-bytes-para-suportar-hs512!";
    private const string Issuer = "WillianSuporte.Api";
    private const string Audience = "WillianSuporte.Client";

    [Fact]
    public void GenerateToken_UsesHmacSha256AndExpectedClaims()
    {
        var generator = new TokenGenerator(30, SigningKey, Issuer, Audience);
        var user = new User("Usuario Teste", "teste@example.com", "hash", null, null, 0, 0, null);

        var tokenString = generator.GenerateToken(user);
        var handler = new JwtSecurityTokenHandler();
        var jwt = handler.ReadJwtToken(tokenString);

        Assert.Equal(SecurityAlgorithms.HmacSha256, jwt.Header.Alg);
        Assert.Equal(Issuer, jwt.Issuer);
        Assert.Contains(Audience, jwt.Audiences);
        Assert.InRange(jwt.ValidTo, DateTime.UtcNow.AddMinutes(29), DateTime.UtcNow.AddMinutes(31));
    }

    [Fact]
    public void ValidateToken_RejectsUnexpectedAlgorithm()
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(SigningKey));
        var handler = new JwtSecurityTokenHandler();

        var tokenWithHmac512 = handler.CreateEncodedJwt(
            issuer: Issuer,
            audience: Audience,
            subject: null,
            notBefore: DateTime.UtcNow.AddMinutes(-1),
            expires: DateTime.UtcNow.AddMinutes(10),
            issuedAt: DateTime.UtcNow,
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha512));

        var validationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = key,
            ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
            ValidateIssuer = true,
            ValidIssuer = Issuer,
            ValidateAudience = true,
            ValidAudience = Audience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };

        Assert.ThrowsAny<SecurityTokenException>(() =>
            handler.ValidateToken(tokenWithHmac512, validationParameters, out _));

        var validToken = new TokenGenerator(30, SigningKey, Issuer, Audience)
            .GenerateToken(new User("Usuario Teste", "teste@example.com", "hash", null, null, 0, 0, null));
        handler.ValidateToken(validToken, validationParameters, out var validatedToken);
        Assert.NotNull(validatedToken);
    }

    [Fact]
    public void Bcrypter_HashesWithWorkFactor12AndVerifies()
    {
        var encrypter = new Bcrypter();
        var hash = encrypter.Encrypt("SenhaForte123!");

        Assert.StartsWith("$2", hash);
        Assert.Contains("$12$", hash);
        Assert.True(encrypter.Verify("SenhaForte123!", hash));
        Assert.False(encrypter.Verify("SenhaErrada", hash));
    }
}
