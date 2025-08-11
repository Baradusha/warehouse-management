namespace WarehouseManagement.Models
{
    public class UnitOfMeasure : EntityBase
    {
        public string Name { get; set; } = string.Empty;
        public bool IsArchived { get; set; } = false;

        // Navigation properties
        public ICollection<ReceiptItem> ReceiptItems { get; set; } = new List<ReceiptItem>();
        public ICollection<ShipmentItem> ShipmentItems { get; set; } = new List<ShipmentItem>();
        public ICollection<Balance> Balances { get; set; } = new List<Balance>();
    }
}
