namespace WarehouseManagement.DTOs
{
    public class BalanceDto
    {
        public int Id { get; set; }
        public int ResourceId { get; set; }
        public string ResourceName { get; set; } = string.Empty;
        public int UnitOfMeasureId { get; set; }
        public string UnitOfMeasureName { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
    }

    public class BalanceFilterDto
    {
        public IEnumerable<int>? ResourceIds { get; set; }
        public IEnumerable<int>? UnitOfMeasureIds { get; set; }
    }
}
