using WarehouseManagement.DTOs;

namespace WarehouseManagement.Services
{
    public interface IUnitOfMeasureService
    {
        Task<IEnumerable<UnitOfMeasureDto>> GetAllAsync(bool includeArchived = false);
        Task<UnitOfMeasureDto> GetByIdAsync(int id);
        Task<UnitOfMeasureDto> CreateAsync(CreateUnitOfMeasureDto dto);
        Task<UnitOfMeasureDto> UpdateAsync(int id, UpdateUnitOfMeasureDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
