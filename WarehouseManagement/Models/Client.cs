namespace WarehouseManagement.Models
{
    public class Client : EntityBase
    {
        public string Name { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public bool IsArchived { get; set; } = false;

        // Navigation properties
        public ICollection<ShipmentDocument> ShipmentDocuments { get; set; } = new List<ShipmentDocument>();
    }
}
