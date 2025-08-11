using Microsoft.EntityFrameworkCore;
using WarehouseManagement.Data;
using WarehouseManagement.DTOs;
using WarehouseManagement.Exceptions;
using WarehouseManagement.Models;

namespace WarehouseManagement.Services
{
    public class BalanceService : IBalanceService
    {
        private readonly WarehouseDbContext _context;

        public BalanceService(WarehouseDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<BalanceDto>> GetAllAsync(BalanceFilterDto? filter = null)
        {
            var query = _context.Balances
                .Include(b => b.Resource)
                .Include(b => b.UnitOfMeasure)
                .AsQueryable();

            if (filter?.ResourceIds != null && filter.ResourceIds.Any())
            {
                query = query.Where(b => filter.ResourceIds.Contains(b.ResourceId));
            }

            if (filter?.UnitOfMeasureIds != null && filter.UnitOfMeasureIds.Any())
            {
                query = query.Where(b => filter.UnitOfMeasureIds.Contains(b.UnitOfMeasureId));
            }

            return await query
                .Select(b => new BalanceDto
                {
                    Id = b.Id,
                    ResourceId = b.ResourceId,
                    ResourceName = b.Resource.Name,
                    UnitOfMeasureId = b.UnitOfMeasureId,
                    UnitOfMeasureName = b.UnitOfMeasure.Name,
                    Quantity = b.Quantity
                })
                .ToListAsync();
        }

        public async Task<BalanceDto> GetByIdAsync(int id)
        {
            var balance = await _context.Balances
                .Include(b => b.Resource)
                .Include(b => b.UnitOfMeasure)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (balance == null)
            {
                throw new NotFoundException($"Balance with ID {id} not found");
            }

            return new BalanceDto
            {
                Id = balance.Id,
                ResourceId = balance.ResourceId,
                ResourceName = balance.Resource.Name,
                UnitOfMeasureId = balance.UnitOfMeasureId,
                UnitOfMeasureName = balance.UnitOfMeasure.Name,
                Quantity = balance.Quantity
            };
        }

        public async Task<BalanceDto> UpdateBalanceAsync(int resourceId, int unitOfMeasureId, decimal quantityChange)
        {
            // Check if resource exists
            var resource = await _context.Resources.FindAsync(resourceId);
            if (resource == null)
            {
                throw new NotFoundException($"Resource with ID {resourceId} not found");
            }

            // Check if unit of measure exists
            var unitOfMeasure = await _context.UnitsOfMeasure.FindAsync(unitOfMeasureId);
            if (unitOfMeasure == null)
            {
                throw new NotFoundException($"Unit of measure with ID {unitOfMeasureId} not found");
            }

            // Find or create balance record
            var balance = await _context.Balances
                .FirstOrDefaultAsync(b => b.ResourceId == resourceId && b.UnitOfMeasureId == unitOfMeasureId);

            if (balance == null)
            {
                // Create new balance if it doesn't exist
                if (quantityChange < 0)
                {
                    throw new BusinessRuleException("Cannot reduce balance below zero");
                }

                balance = new Balance
                {
                    ResourceId = resourceId,
                    UnitOfMeasureId = unitOfMeasureId,
                    Quantity = quantityChange
                };

                _context.Balances.Add(balance);
            }
            else
            {
                // Update existing balance
                var newQuantity = balance.Quantity + quantityChange;

                if (newQuantity < 0)
                {
                    throw new BusinessRuleException("Cannot reduce balance below zero");
                }

                balance.Quantity = newQuantity;

                // If quantity becomes zero, remove the balance record
                if (balance.Quantity == 0)
                {
                    _context.Balances.Remove(balance);
                }
            }

            await _context.SaveChangesAsync();

            return new BalanceDto
            {
                Id = balance.Id,
                ResourceId = balance.ResourceId,
                ResourceName = resource.Name,
                UnitOfMeasureId = balance.UnitOfMeasureId,
                UnitOfMeasureName = unitOfMeasure.Name,
                Quantity = balance.Quantity
            };
        }
    }
}
