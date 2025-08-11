using Microsoft.EntityFrameworkCore;
using WarehouseManagement.Data;
using WarehouseManagement.DTOs;
using WarehouseManagement.Exceptions;
using WarehouseManagement.Models;

namespace WarehouseManagement.Services
{
    public class ResourceService : IResourceService
    {
        private readonly WarehouseDbContext _context;

        public ResourceService(WarehouseDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ResourceDto>> GetAllAsync(bool includeArchived = false)
        {
            var query = _context.Resources.AsQueryable();

            if (!includeArchived)
            {
                query = query.Where(r => !r.IsArchived);
            }

            return await query
                .Select(r => new ResourceDto
                {
                    Id = r.Id,
                    Name = r.Name,
                    IsArchived = r.IsArchived
                })
                .ToListAsync();
        }

        public async Task<ResourceDto> GetByIdAsync(int id)
        {
            var resource = await _context.Resources.FindAsync(id);

            if (resource == null)
            {
                throw new NotFoundException($"Resource with ID {id} not found");
            }

            return new ResourceDto
            {
                Id = resource.Id,
                Name = resource.Name,
                IsArchived = resource.IsArchived
            };
        }

        public async Task<ResourceDto> CreateAsync(CreateResourceDto dto)
        {
            var existingResource = await _context.Resources
                .FirstOrDefaultAsync(r => r.Name.ToLower() == dto.Name.ToLower());

            if (existingResource != null)
            {
                throw new DuplicateEntityException($"Resource with name '{dto.Name}' already exists");
            }

            var resource = new Resource
            {
                Name = dto.Name,
                IsArchived = false
            };

            _context.Resources.Add(resource);
            await _context.SaveChangesAsync();

            return new ResourceDto
            {
                Id = resource.Id,
                Name = resource.Name,
                IsArchived = resource.IsArchived
            };
        }

        public async Task<ResourceDto> UpdateAsync(int id, UpdateResourceDto dto)
        {
            var resource = await _context.Resources.FindAsync(id);

            if (resource == null)
            {
                throw new NotFoundException($"Resource with ID {id} not found");
            }

            if (resource.Name != dto.Name)
            {
                var existingResource = await _context.Resources
                    .FirstOrDefaultAsync(r => r.Name.ToLower() == dto.Name.ToLower() && r.Id != id);

                if (existingResource != null)
                {
                    throw new DuplicateEntityException($"Resource with name '{dto.Name}' already exists");
                }
            }

            resource.Name = dto.Name;
            resource.IsArchived = dto.IsArchived;

            await _context.SaveChangesAsync();

            return new ResourceDto
            {
                Id = resource.Id,
                Name = resource.Name,
                IsArchived = resource.IsArchived
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var resource = await _context.Resources
                .Include(r => r.ReceiptItems)
                .Include(r => r.ShipmentItems)
                .Include(r => r.Balances)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (resource == null)
            {
                throw new NotFoundException($"Resource with ID {id} not found");
            }

            if (resource.ReceiptItems.Any() || resource.ShipmentItems.Any() || resource.Balances.Any())
            {
                throw new BusinessRuleException("Cannot delete a resource that is in use. Consider archiving it instead.");
            }

            _context.Resources.Remove(resource);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
