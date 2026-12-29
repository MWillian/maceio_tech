namespace MaceioTech.Domain.CepValidation
{
    public interface ICepValidator
    {
        Task<bool> IsValidCepAsync(string cep);
    }
}
