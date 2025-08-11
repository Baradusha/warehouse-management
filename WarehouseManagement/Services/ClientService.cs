using Microsoft.EntityFrameworkCore;
using WarehouseManagement.Data;
using WarehouseManagement.DTOs;
using WarehouseManagement.Exceptions;
using WarehouseManagement.Models;

namespace WarehouseManagement.Services
{
    public class ClientService : IClientService
    {
        private readonly WarehouseDbContext _context;

        public ClientService(WarehouseDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ClientDto>> GetAllAsync(bool includeArchived = false)
        {
            var query = _context.Clients.AsQueryable();

            if (!includeArchived)
            {
                query = query.Where(c => !c.IsArchived);
            }

            return await query
                .Select(c => new ClientDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Address = c.Address,
                    IsArchived = c.IsArchived
                })
                .ToListAsync();
        }

        public async Task<ClientDto> GetByIdAsync(int id)
        {
            var client = await _context.Clients.FindAsync(id);

            if (client == null)
            {
                throw new NotFoundException($"Client with ID {id} not found");
            }

            return new ClientDto
            {
                Id = client.Id,
                Name = client.Name,
                Address = client.Address,
                IsArchived = client.IsArchived
            };
        }

        public async Task<ClientDto> CreateAsync(CreateClientDto dto)
        {
            var existingClient = await _context.Clients
                .FirstOrDefaultAsync(c => c.Name.ToLower() == dto.Name.ToLower());

            if (existingClient != null)
            {
                throw new DuplicateEntityException($"Client with name '{dto.Name}' already exists");
            }

            var client = new Client
            {
                Name = dto.Name,
                Address = dto.Address,
                IsArchived = false
            };

            _context.Clients.Add(client);
            await _context.SaveChangesAsync();

            return new ClientDto
            {
                Id = client.Id,
                Name = client.Name,
                Address = client.Address,
                IsArchived = client.IsArchived
            };
        }

        public async Task<ClientDto> UpdateAsync(int id, UpdateClientDto dto)
        {
            var client = await _context.Clients.FindAsync(id);

            if (client == null)
            {
                throw new NotFoundException($"Client with ID {id} not found");
            }

            if (client.Name != dto.Name)
            {
                var existingClient = await _context.Clients
                    .FirstOrDefaultAsync(c => c.Name.ToLower() == dto.Name.ToLower() && c.Id != id);

                if (existingClient != null)
                {
                    throw new DuplicateEntityException($"Client with name '{dto.Name}' already exists");
                }
            }

            client.Name = dto.Name;
            client.Address = dto.Address;
            client.IsArchived = dto.IsArchived;

            await _context.SaveChangesAsync();

            return new ClientDto
            {
                Id = client.Id,
                Name = client.Name,
                Address = client.Address,
                IsArchived = client.IsArchived
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var client = await _context.Clients
                .Include(c => c.ShipmentDocuments)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (client == null)
            {
                throw new NotFoundException($"Client with ID {id} not found");
            }

            if (client.ShipmentDocuments.Any())
            {
                throw new BusinessRuleException("Cannot delete a client that is in use. Consider archiving it instead.");
            }

            _context.Clients.Remove(client);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
