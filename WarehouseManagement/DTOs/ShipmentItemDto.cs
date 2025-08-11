namespace WarehouseManagement.DTOs
{
    public class ShipmentItemDto
    {
        public int Id { get; set; }
        public int ResourceId { get; set; }
        public string ResourceName { get; set; } = string.Empty;
        public int UnitOfMeasureId { get; set; }
        public string UnitOfMeasureName { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
    }

    public class CreateShipmentItemDto
    {
        public int ResourceId { get; set; }
        public int UnitOfMeasureId { get; set; }
        public decimal Quantity { get; set; }
    }
}
