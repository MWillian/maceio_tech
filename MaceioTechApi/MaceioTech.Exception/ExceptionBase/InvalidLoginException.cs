using System.Net;

namespace MaceioTech.Exception.ExceptionBase
{
    public class InvalidLoginException : MaceioTechException
    {
        private readonly string _errorMessage;
        public override int StatusCode => (int)HttpStatusCode.Unauthorized;
        public InvalidLoginException(string errorMessage) : base(errorMessage)
        {
            _errorMessage = errorMessage;
        }
        public override List<string> GetErrors()
        {
            return [_errorMessage];
        }
    }
}
