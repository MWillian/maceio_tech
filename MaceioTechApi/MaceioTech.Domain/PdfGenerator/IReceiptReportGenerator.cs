using MaceioTech.Domain.DTOs;

namespace MaceioTech.Domain.PdfGenerator
{
    public interface IReceiptReportGenerator
    {
        byte[] GenerateReceiptPdf(ReceiptReportDto receiptData);
    }
}
