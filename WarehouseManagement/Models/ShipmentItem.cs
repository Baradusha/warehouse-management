namespace WarehouseManagement.Models
{
    public class ShipmentItem : EntityBase
    {
        public int ShipmentDocumentId { get; set; }
        public int ResourceId { get; set; }
        public int UnitOfMeasureId { get; set; }
        public decimal Quantity { get; set; }

        // Navigation properties
        public ShipmentDocument ShipmentDocument { get; set; } = null!;
        public Resource Resource { get; set; } = null!;
        public UnitOfMeasure UnitOfMeasure { get; set; } = null!;
    }
}
