namespace WarehouseManagement.Models
{
    public class Balance : EntityBase
    {
        public int ResourceId { get; set; }
        public int UnitOfMeasureId { get; set; }
        public decimal Quantity { get; set; }

        // Navigation properties
        public Resource Resource { get; set; } = null!;
        public UnitOfMeasure UnitOfMeasure { get; set; } = null!;
    }
}
