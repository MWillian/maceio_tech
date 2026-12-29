namespace MaceioTech.Exception.ExceptionBase
{
    public abstract class MaceioTechException : SystemException
    {
        protected MaceioTechException(string message) : base(message) { }
        public abstract int StatusCode { get; }
        public abstract List<string> GetErrors();
    }
}
