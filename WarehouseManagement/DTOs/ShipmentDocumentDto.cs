using WarehouseManagement.Models;

namespace WarehouseManagement.DTOs
{
    public class ShipmentDocumentDto
    {
        public int Id { get; set; }
        public string Number { get; set; } = string.Empty;
        public int ClientId { get; set; }
        public string ClientName { get; set; } = string.Empty;
        public DateTime Date { get; set; }
        public ShipmentStatus Status { get; set; }
        public string StatusDisplay => Status.ToString();
        public List<ShipmentItemDto> Items { get; set; } = new List<ShipmentItemDto>();
    }

    public class CreateShipmentDocumentDto
    {
        public string Number { get; set; } = string.Empty;
        public int ClientId { get; set; }
        public DateTime Date { get; set; }
        public List<CreateShipmentItemDto> Items { get; set; } = new List<CreateShipmentItemDto>();
    }

    public class UpdateShipmentDocumentDto
    {
        public string Number { get; set; } = string.Empty;
        public int ClientId { get; set; }
        public DateTime Date { get; set; }
        public List<CreateShipmentItemDto> Items { get; set; } = new List<CreateShipmentItemDto>();
    }

    public class ShipmentFilterDto
    {
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public IEnumerable<string>? Numbers { get; set; }
        public IEnumerable<int>? ResourceIds { get; set; }
        public IEnumerable<int>? UnitOfMeasureIds { get; set; }
    }
}
