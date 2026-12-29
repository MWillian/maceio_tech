using MaceioTech.Domain.DTOs;

namespace MaceioTech.Domain.PdfGenerator
{
    public interface IOrderServiceReportGenerator
    {
        byte[] GenerateOrderServicePdf(ServiceRequestReportDto serviceRequest);
    }
}
