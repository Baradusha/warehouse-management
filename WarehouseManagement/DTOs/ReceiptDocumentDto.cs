namespace WarehouseManagement.DTOs
{
    public class ReceiptDocumentDto
    {
        public int Id { get; set; }
        public string Number { get; set; } = string.Empty;
        public DateTime Date { get; set; }
        public List<ReceiptItemDto> Items { get; set; } = new List<ReceiptItemDto>();
    }

    public class CreateReceiptDocumentDto
    {
        public string Number { get; set; } = string.Empty;
        public DateTime Date { get; set; }
        public List<CreateReceiptItemDto> Items { get; set; } = new List<CreateReceiptItemDto>();
    }

    public class UpdateReceiptDocumentDto
    {
        public string Number { get; set; } = string.Empty;
        public DateTime Date { get; set; }
        public List<CreateReceiptItemDto> Items { get; set; } = new List<CreateReceiptItemDto>();
    }

    public class ReceiptFilterDto
    {
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public IEnumerable<string>? Numbers { get; set; }
        public IEnumerable<int>? ResourceIds { get; set; }
        public IEnumerable<int>? UnitOfMeasureIds { get; set; }
    }
}
