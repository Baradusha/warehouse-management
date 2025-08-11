using WarehouseManagement.DTOs;

namespace WarehouseManagement.Services
{
    public interface IBalanceService
    {
        Task<IEnumerable<BalanceDto>> GetAllAsync(BalanceFilterDto? filter = null);
        Task<BalanceDto> GetByIdAsync(int id);
        Task<BalanceDto> UpdateBalanceAsync(int resourceId, int unitOfMeasureId, decimal quantityChange);
    }
}
