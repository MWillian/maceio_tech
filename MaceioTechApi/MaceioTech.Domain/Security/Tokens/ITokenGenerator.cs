using MaceioTech.Domain.Entities;

namespace MaceioTech.Domain.Security.Tokens
{
    public interface ITokenGenerator
    {
        string GenerateToken(User user);
        string GenerateRefreshToken();
    }
}
