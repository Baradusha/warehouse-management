namespace WarehouseManagement.Models
{
    public class ReceiptItem : EntityBase
    {
        public int ReceiptDocumentId { get; set; }
        public int ResourceId { get; set; }
        public int UnitOfMeasureId { get; set; }
        public decimal Quantity { get; set; }

        // Navigation properties
        public ReceiptDocument ReceiptDocument { get; set; } = null!;
        public Resource Resource { get; set; } = null!;
        public UnitOfMeasure UnitOfMeasure { get; set; } = null!;
    }
}
