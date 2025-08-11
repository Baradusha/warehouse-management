namespace WarehouseManagement.Models
{
    public class ReceiptDocument : EntityBase
    {
        public string Number { get; set; } = string.Empty;
        public DateTime Date { get; set; } = DateTime.Now;

        // Navigation properties
        public ICollection<ReceiptItem> Items { get; set; } = new List<ReceiptItem>();
    }
}
