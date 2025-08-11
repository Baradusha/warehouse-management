using Microsoft.EntityFrameworkCore;
using WarehouseManagement.Data;
using WarehouseManagement.DTOs;
using WarehouseManagement.Exceptions;
using WarehouseManagement.Models;

namespace WarehouseManagement.Services
{
    public class ReceiptDocumentService : IReceiptDocumentService
    {
        private readonly WarehouseDbContext _context;
        private readonly IBalanceService _balanceService;

        public ReceiptDocumentService(WarehouseDbContext context, IBalanceService balanceService)
        {
            _context = context;
            _balanceService = balanceService;
        }

        public async Task<IEnumerable<ReceiptDocumentDto>> GetAllAsync(ReceiptFilterDto? filter = null)
        {
            var query = _context.ReceiptDocuments
                .Include(r => r.Items)
                .ThenInclude(i => i.Resource)
                .Include(r => r.Items)
                .ThenInclude(i => i.UnitOfMeasure)
                .AsQueryable();

            if (filter != null)
            {
                if (filter.StartDate.HasValue)
                {
                    query = query.Where(r => r.Date >= filter.StartDate.Value);
                }

                if (filter.EndDate.HasValue)
                {
                    query = query.Where(r => r.Date <= filter.EndDate.Value);
                }

                if (filter.Numbers != null && filter.Numbers.Any())
                {
                    query = query.Where(r => filter.Numbers.Contains(r.Number));
                }

                if (filter.ResourceIds != null && filter.ResourceIds.Any())
                {
                    query = query.Where(r => r.Items.Any(i => filter.ResourceIds.Contains(i.ResourceId)));
                }

                if (filter.UnitOfMeasureIds != null && filter.UnitOfMeasureIds.Any())
                {
                    query = query.Where(r => r.Items.Any(i => filter.UnitOfMeasureIds.Contains(i.UnitOfMeasureId)));
                }
            }

            return await query
                .Select(r => new ReceiptDocumentDto
                {
                    Id = r.Id,
                    Number = r.Number,
                    Date = r.Date,
                    Items = r.Items.Select(i => new ReceiptItemDto
                    {
                        Id = i.Id,
                        ResourceId = i.ResourceId,
                        ResourceName = i.Resource.Name,
                        UnitOfMeasureId = i.UnitOfMeasureId,
                        UnitOfMeasureName = i.UnitOfMeasure.Name,
                        Quantity = i.Quantity
                    }).ToList()
                })
                .OrderByDescending(r => r.Date)
                .ToListAsync();
        }

        public async Task<ReceiptDocumentDto> GetByIdAsync(int id)
        {
            var receipt = await _context.ReceiptDocuments
                .Include(r => r.Items)
                .ThenInclude(i => i.Resource)
                .Include(r => r.Items)
                .ThenInclude(i => i.UnitOfMeasure)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (receipt == null)
            {
                throw new NotFoundException($"Receipt document with ID {id} not found");
            }

            return new ReceiptDocumentDto
            {
                Id = receipt.Id,
                Number = receipt.Number,
                Date = receipt.Date,
                Items = receipt.Items.Select(i => new ReceiptItemDto
                {
                    Id = i.Id,
                    ResourceId = i.ResourceId,
                    ResourceName = i.Resource.Name,
                    UnitOfMeasureId = i.UnitOfMeasureId,
                    UnitOfMeasureName = i.UnitOfMeasure.Name,
                    Quantity = i.Quantity
                }).ToList()
            };
        }

        public async Task<ReceiptDocumentDto> CreateAsync(CreateReceiptDocumentDto dto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // Check for duplicate document number
                if (await _context.ReceiptDocuments.AnyAsync(r => r.Number == dto.Number))
                {
                    throw new DuplicateEntityException($"Receipt document with number '{dto.Number}' already exists");
                }

                // Create document
                var receipt = new ReceiptDocument
                {
                    Number = dto.Number,
                    Date = dto.Date,
                    Items = new List<ReceiptItem>()
                };

                _context.ReceiptDocuments.Add(receipt);
                await _context.SaveChangesAsync();

                // Add items and update balances
                foreach (var itemDto in dto.Items)
                {
                    var item = new ReceiptItem
                    {
                        ReceiptDocumentId = receipt.Id,
                        ResourceId = itemDto.ResourceId,
                        UnitOfMeasureId = itemDto.UnitOfMeasureId,
                        Quantity = itemDto.Quantity
                    };

                    _context.ReceiptItems.Add(item);

                    // Update balance
                    await _balanceService.UpdateBalanceAsync(itemDto.ResourceId, itemDto.UnitOfMeasureId, itemDto.Quantity);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                // Return created document
                return await GetByIdAsync(receipt.Id);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<ReceiptDocumentDto> UpdateAsync(int id, UpdateReceiptDocumentDto dto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var receipt = await _context.ReceiptDocuments
                    .Include(r => r.Items)
                    .FirstOrDefaultAsync(r => r.Id == id);

                if (receipt == null)
                {
                    throw new NotFoundException($"Receipt document with ID {id} not found");
                }

                // Check for duplicate document number
                if (receipt.Number != dto.Number && await _context.ReceiptDocuments.AnyAsync(r => r.Number == dto.Number && r.Id != id))
                {
                    throw new DuplicateEntityException($"Receipt document with number '{dto.Number}' already exists");
                }

                // Revert current balance changes
                foreach (var item in receipt.Items)
                {
                    await _balanceService.UpdateBalanceAsync(item.ResourceId, item.UnitOfMeasureId, -item.Quantity);
                }

                // Update document properties
                receipt.Number = dto.Number;
                receipt.Date = dto.Date;

                // Remove all existing items
                _context.ReceiptItems.RemoveRange(receipt.Items);

                // Add new items
                foreach (var itemDto in dto.Items)
                {
                    var item = new ReceiptItem
                    {
                        ReceiptDocumentId = receipt.Id,
                        ResourceId = itemDto.ResourceId,
                        UnitOfMeasureId = itemDto.UnitOfMeasureId,
                        Quantity = itemDto.Quantity
                    };

                    _context.ReceiptItems.Add(item);

                    // Update balance with new quantities
                    await _balanceService.UpdateBalanceAsync(itemDto.ResourceId, itemDto.UnitOfMeasureId, itemDto.Quantity);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                // Return updated document
                return await GetByIdAsync(receipt.Id);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<bool> DeleteAsync(int id)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var receipt = await _context.ReceiptDocuments
                    .Include(r => r.Items)
                    .FirstOrDefaultAsync(r => r.Id == id);

                if (receipt == null)
                {
                    throw new NotFoundException($"Receipt document with ID {id} not found");
                }

                // Revert balance changes
                foreach (var item in receipt.Items)
                {
                    await _balanceService.UpdateBalanceAsync(item.ResourceId, item.UnitOfMeasureId, -item.Quantity);
                }

                // Remove document and its items
                _context.ReceiptDocuments.Remove(receipt);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
                return true;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}
