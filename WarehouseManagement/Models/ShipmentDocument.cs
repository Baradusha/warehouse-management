namespace WarehouseManagement.Models
{
    public enum ShipmentStatus
    {
        Draft,
        Signed,
        Revoked
    }

    public class ShipmentDocument : EntityBase
    {
        public string Number { get; set; } = string.Empty;
        public int ClientId { get; set; }
        public DateTime Date { get; set; } = DateTime.Now;
        public ShipmentStatus Status { get; set; } = ShipmentStatus.Draft;

        // Navigation properties
        public Client Client { get; set; } = null!;
        public ICollection<ShipmentItem> Items { get; set; } = new List<ShipmentItem>();
    }
}
