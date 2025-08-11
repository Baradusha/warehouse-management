using WarehouseManagement.DTOs;

namespace WarehouseManagement.Services
{
    public interface IResourceService
    {
        Task<IEnumerable<ResourceDto>> GetAllAsync(bool includeArchived = false);
        Task<ResourceDto> GetByIdAsync(int id);
        Task<ResourceDto> CreateAsync(CreateResourceDto dto);
        Task<ResourceDto> UpdateAsync(int id, UpdateResourceDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
