using WarehouseManagement.DTOs;

namespace WarehouseManagement.Services
{
    public interface IShipmentDocumentService
    {
        Task<IEnumerable<ShipmentDocumentDto>> GetAllAsync(ShipmentFilterDto? filter = null);
        Task<ShipmentDocumentDto> GetByIdAsync(int id);
        Task<ShipmentDocumentDto> CreateAsync(CreateShipmentDocumentDto dto);
        Task<ShipmentDocumentDto> UpdateAsync(int id, UpdateShipmentDocumentDto dto);
        Task<bool> DeleteAsync(int id);
        Task<ShipmentDocumentDto> SignAsync(int id);
        Task<ShipmentDocumentDto> RevokeAsync(int id);
    }
}
