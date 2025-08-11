using Microsoft.EntityFrameworkCore;
using WarehouseManagement.Data;
using WarehouseManagement.DTOs;
using WarehouseManagement.Exceptions;
using WarehouseManagement.Models;

namespace WarehouseManagement.Services
{
    public class ShipmentDocumentService : IShipmentDocumentService
    {
        private readonly WarehouseDbContext _context;
        private readonly IBalanceService _balanceService;

        public ShipmentDocumentService(WarehouseDbContext context, IBalanceService balanceService)
        {
            _context = context;
            _balanceService = balanceService;
        }

        public async Task<IEnumerable<ShipmentDocumentDto>> GetAllAsync(ShipmentFilterDto? filter = null)
        {
            var query = _context.ShipmentDocuments
                .Include(s => s.Client)
                .Include(s => s.Items)
                .ThenInclude(i => i.Resource)
                .Include(s => s.Items)
                .ThenInclude(i => i.UnitOfMeasure)
                .AsQueryable();

            if (filter != null)
            {
                if (filter.StartDate.HasValue)
                {
                    query = query.Where(s => s.Date >= filter.StartDate.Value);
                }

                if (filter.EndDate.HasValue)
                {
                    query = query.Where(s => s.Date <= filter.EndDate.Value);
                }

                if (filter.Numbers != null && filter.Numbers.Any())
                {
                    query = query.Where(s => filter.Numbers.Contains(s.Number));
                }

                if (filter.ResourceIds != null && filter.ResourceIds.Any())
                {
                    query = query.Where(s => s.Items.Any(i => filter.ResourceIds.Contains(i.ResourceId)));
                }

                if (filter.UnitOfMeasureIds != null && filter.UnitOfMeasureIds.Any())
                {
                    query = query.Where(s => s.Items.Any(i => filter.UnitOfMeasureIds.Contains(i.UnitOfMeasureId)));
                }
            }

            return await query
                .Select(s => new ShipmentDocumentDto
                {
                    Id = s.Id,
                    Number = s.Number,
                    ClientId = s.ClientId,
                    ClientName = s.Client.Name,
                    Date = s.Date,
                    Status = s.Status,
                    Items = s.Items.Select(i => new ShipmentItemDto
                    {
                        Id = i.Id,
                        ResourceId = i.ResourceId,
                        ResourceName = i.Resource.Name,
                        UnitOfMeasureId = i.UnitOfMeasureId,
                        UnitOfMeasureName = i.UnitOfMeasure.Name,
                        Quantity = i.Quantity
                    }).ToList()
                })
                .OrderByDescending(s => s.Date)
                .ToListAsync();
        }

        public async Task<ShipmentDocumentDto> GetByIdAsync(int id)
        {
            var shipment = await _context.ShipmentDocuments
                .Include(s => s.Client)
                .Include(s => s.Items)
                .ThenInclude(i => i.Resource)
                .Include(s => s.Items)
                .ThenInclude(i => i.UnitOfMeasure)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (shipment == null)
            {
                throw new NotFoundException($"Shipment document with ID {id} not found");
            }

            return new ShipmentDocumentDto
            {
                Id = shipment.Id,
                Number = shipment.Number,
                ClientId = shipment.ClientId,
                ClientName = shipment.Client.Name,
                Date = shipment.Date,
                Status = shipment.Status,
                Items = shipment.Items.Select(i => new ShipmentItemDto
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

        public async Task<ShipmentDocumentDto> CreateAsync(CreateShipmentDocumentDto dto)
        {
            // Check for empty items
            if (dto.Items == null || !dto.Items.Any())
            {
                throw new BusinessRuleException("Shipment document must contain at least one item");
            }

            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // Check for duplicate document number
                if (await _context.ShipmentDocuments.AnyAsync(s => s.Number == dto.Number))
                {
                    throw new DuplicateEntityException($"Shipment document with number '{dto.Number}' already exists");
                }

                // Check if client exists
                var client = await _context.Clients.FindAsync(dto.ClientId);
                if (client == null)
                {
                    throw new NotFoundException($"Client with ID {dto.ClientId} not found");
                }

                if (client.IsArchived)
                {
                    throw new BusinessRuleException("Cannot create shipment for archived client");
                }

                // Create document
                var shipment = new ShipmentDocument
                {
                    Number = dto.Number,
                    ClientId = dto.ClientId,
                    Date = dto.Date,
                    Status = ShipmentStatus.Draft,
                    Items = new List<ShipmentItem>()
                };

                _context.ShipmentDocuments.Add(shipment);
                await _context.SaveChangesAsync();

                // Add items (no balance changes yet as it's in draft status)
                foreach (var itemDto in dto.Items)
                {
                    // Check if resource and unit of measure exist and are not archived
                    var resource = await _context.Resources.FindAsync(itemDto.ResourceId);
                    if (resource == null)
                    {
                        throw new NotFoundException($"Resource with ID {itemDto.ResourceId} not found");
                    }

                    if (resource.IsArchived)
                    {
                        throw new BusinessRuleException($"Cannot use archived resource: {resource.Name}");
                    }

                    var unitOfMeasure = await _context.UnitsOfMeasure.FindAsync(itemDto.UnitOfMeasureId);
                    if (unitOfMeasure == null)
                    {
                        throw new NotFoundException($"Unit of measure with ID {itemDto.UnitOfMeasureId} not found");
                    }

                    if (unitOfMeasure.IsArchived)
                    {
                        throw new BusinessRuleException($"Cannot use archived unit of measure: {unitOfMeasure.Name}");
                    }

                    var item = new ShipmentItem
                    {
                        ShipmentDocumentId = shipment.Id,
                        ResourceId = itemDto.ResourceId,
                        UnitOfMeasureId = itemDto.UnitOfMeasureId,
                        Quantity = itemDto.Quantity
                    };

                    _context.ShipmentItems.Add(item);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                // Return created document
                return await GetByIdAsync(shipment.Id);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<ShipmentDocumentDto> UpdateAsync(int id, UpdateShipmentDocumentDto dto)
        {
            // Check for empty items
            if (dto.Items == null || !dto.Items.Any())
            {
                throw new BusinessRuleException("Shipment document must contain at least one item");
            }

            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var shipment = await _context.ShipmentDocuments
                    .Include(s => s.Items)
                    .FirstOrDefaultAsync(s => s.Id == id);

                if (shipment == null)
                {
                    throw new NotFoundException($"Shipment document with ID {id} not found");
                }

                // Can only update documents in draft status
                if (shipment.Status != ShipmentStatus.Draft)
                {
                    throw new BusinessRuleException($"Cannot update shipment document with status {shipment.Status}");
                }

                // Check for duplicate document number
                if (shipment.Number != dto.Number && await _context.ShipmentDocuments.AnyAsync(s => s.Number == dto.Number && s.Id != id))
                {
                    throw new DuplicateEntityException($"Shipment document with number '{dto.Number}' already exists");
                }

                // Check if client exists and is not archived
                var client = await _context.Clients.FindAsync(dto.ClientId);
                if (client == null)
                {
                    throw new NotFoundException($"Client with ID {dto.ClientId} not found");
                }

                if (client.IsArchived && shipment.ClientId != dto.ClientId)
                {
                    throw new BusinessRuleException("Cannot update shipment to use an archived client");
                }

                // Update document properties
                shipment.Number = dto.Number;
                shipment.ClientId = dto.ClientId;
                shipment.Date = dto.Date;

                // Remove all existing items
                _context.ShipmentItems.RemoveRange(shipment.Items);

                // Add new items
                foreach (var itemDto in dto.Items)
                {
                    // Check if resource and unit of measure exist and are not archived
                    var resource = await _context.Resources.FindAsync(itemDto.ResourceId);
                    if (resource == null)
                    {
                        throw new NotFoundException($"Resource with ID {itemDto.ResourceId} not found");
                    }

                    if (resource.IsArchived)
                    {
                        throw new BusinessRuleException($"Cannot use archived resource: {resource.Name}");
                    }

                    var unitOfMeasure = await _context.UnitsOfMeasure.FindAsync(itemDto.UnitOfMeasureId);
                    if (unitOfMeasure == null)
                    {
                        throw new NotFoundException($"Unit of measure with ID {itemDto.UnitOfMeasureId} not found");
                    }

                    if (unitOfMeasure.IsArchived)
                    {
                        throw new BusinessRuleException($"Cannot use archived unit of measure: {unitOfMeasure.Name}");
                    }

                    var item = new ShipmentItem
                    {
                        ShipmentDocumentId = shipment.Id,
                        ResourceId = itemDto.ResourceId,
                        UnitOfMeasureId = itemDto.UnitOfMeasureId,
                        Quantity = itemDto.Quantity
                    };

                    _context.ShipmentItems.Add(item);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                // Return updated document
                return await GetByIdAsync(shipment.Id);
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
                var shipment = await _context.ShipmentDocuments
                    .Include(s => s.Items)
                    .FirstOrDefaultAsync(s => s.Id == id);

                if (shipment == null)
                {
                    throw new NotFoundException($"Shipment document with ID {id} not found");
                }

                // Can only delete documents in draft status
                if (shipment.Status != ShipmentStatus.Draft)
                {
                    throw new BusinessRuleException($"Cannot delete shipment document with status {shipment.Status}");
                }

                // Remove document and its items
                _context.ShipmentDocuments.Remove(shipment);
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

        public async Task<ShipmentDocumentDto> SignAsync(int id)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var shipment = await _context.ShipmentDocuments
                    .Include(s => s.Items)
                    .FirstOrDefaultAsync(s => s.Id == id);

                if (shipment == null)
                {
                    throw new NotFoundException($"Shipment document with ID {id} not found");
                }

                // Can only sign documents in draft status
                if (shipment.Status != ShipmentStatus.Draft)
                {
                    throw new BusinessRuleException($"Cannot sign shipment document with status {shipment.Status}");
                }

                // Update balances for all items
                foreach (var item in shipment.Items)
                {
                    try
                    {
                        // Try to reduce balance by the shipped quantity
                        await _balanceService.UpdateBalanceAsync(item.ResourceId, item.UnitOfMeasureId, -item.Quantity);
                    }
                    catch (BusinessRuleException ex)
                    {
                        throw new BusinessRuleException($"Cannot sign document: {ex.Message}");
                    }
                }

                // Update document status
                shipment.Status = ShipmentStatus.Signed;
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
                return await GetByIdAsync(shipment.Id);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<ShipmentDocumentDto> RevokeAsync(int id)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var shipment = await _context.ShipmentDocuments
                    .Include(s => s.Items)
                    .FirstOrDefaultAsync(s => s.Id == id);

                if (shipment == null)
                {
                    throw new NotFoundException($"Shipment document with ID {id} not found");
                }

                // Can only revoke documents in signed status
                if (shipment.Status != ShipmentStatus.Signed)
                {
                    throw new BusinessRuleException($"Cannot revoke shipment document with status {shipment.Status}");
                }

                // Update balances for all items
                foreach (var item in shipment.Items)
                {
                    // Return items to balance
                    await _balanceService.UpdateBalanceAsync(item.ResourceId, item.UnitOfMeasureId, item.Quantity);
                }

                // Update document status
                shipment.Status = ShipmentStatus.Revoked;
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
                return await GetByIdAsync(shipment.Id);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}
