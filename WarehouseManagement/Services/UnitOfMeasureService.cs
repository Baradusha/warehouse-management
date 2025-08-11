using Microsoft.EntityFrameworkCore;
using WarehouseManagement.Data;
using WarehouseManagement.DTOs;
using WarehouseManagement.Exceptions;
using WarehouseManagement.Models;

namespace WarehouseManagement.Services
{
    public class UnitOfMeasureService : IUnitOfMeasureService
    {
        private readonly WarehouseDbContext _context;

        public UnitOfMeasureService(WarehouseDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<UnitOfMeasureDto>> GetAllAsync(bool includeArchived = false)
        {
            var query = _context.UnitsOfMeasure.AsQueryable();

            if (!includeArchived)
            {
                query = query.Where(u => !u.IsArchived);
            }

            return await query
                .Select(u => new UnitOfMeasureDto
                {
                    Id = u.Id,
                    Name = u.Name,
                    IsArchived = u.IsArchived
                })
                .ToListAsync();
        }

        public async Task<UnitOfMeasureDto> GetByIdAsync(int id)
        {
            var unit = await _context.UnitsOfMeasure.FindAsync(id);

            if (unit == null)
            {
                throw new NotFoundException($"Unit of measure with ID {id} not found");
            }

            return new UnitOfMeasureDto
            {
                Id = unit.Id,
                Name = unit.Name,
                IsArchived = unit.IsArchived
            };
        }

        public async Task<UnitOfMeasureDto> CreateAsync(CreateUnitOfMeasureDto dto)
        {
            var existingUnit = await _context.UnitsOfMeasure
                .FirstOrDefaultAsync(u => u.Name.ToLower() == dto.Name.ToLower());

            if (existingUnit != null)
            {
                throw new DuplicateEntityException($"Unit of measure with name '{dto.Name}' already exists");
            }

            var unit = new UnitOfMeasure
            {
                Name = dto.Name,
                IsArchived = false
            };

            _context.UnitsOfMeasure.Add(unit);
            await _context.SaveChangesAsync();

            return new UnitOfMeasureDto
            {
                Id = unit.Id,
                Name = unit.Name,
                IsArchived = unit.IsArchived
            };
        }

        public async Task<UnitOfMeasureDto> UpdateAsync(int id, UpdateUnitOfMeasureDto dto)
        {
            var unit = await _context.UnitsOfMeasure.FindAsync(id);

            if (unit == null)
            {
                throw new NotFoundException($"Unit of measure with ID {id} not found");
            }

            if (unit.Name != dto.Name)
            {
                var existingUnit = await _context.UnitsOfMeasure
                    .FirstOrDefaultAsync(u => u.Name.ToLower() == dto.Name.ToLower() && u.Id != id);

                if (existingUnit != null)
                {
                    throw new DuplicateEntityException($"Unit of measure with name '{dto.Name}' already exists");
                }
            }

            unit.Name = dto.Name;
            unit.IsArchived = dto.IsArchived;

            await _context.SaveChangesAsync();

            return new UnitOfMeasureDto
            {
                Id = unit.Id,
                Name = unit.Name,
                IsArchived = unit.IsArchived
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var unit = await _context.UnitsOfMeasure
                .Include(u => u.ReceiptItems)
                .Include(u => u.ShipmentItems)
                .Include(u => u.Balances)
                .FirstOrDefaultAsync(u => u.Id == id);

            if (unit == null)
            {
                throw new NotFoundException($"Unit of measure with ID {id} not found");
            }

            if (unit.ReceiptItems.Any() || unit.ShipmentItems.Any() || unit.Balances.Any())
            {
                throw new BusinessRuleException("Cannot delete a unit of measure that is in use. Consider archiving it instead.");
            }

            _context.UnitsOfMeasure.Remove(unit);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
