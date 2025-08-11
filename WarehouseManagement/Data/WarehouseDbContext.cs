using Microsoft.EntityFrameworkCore;
using WarehouseManagement.Models;

namespace WarehouseManagement.Data
{
    public class WarehouseDbContext : DbContext
    {
        public WarehouseDbContext(DbContextOptions<WarehouseDbContext> options) : base(options) { }

        public DbSet<Resource> Resources { get; set; }
        public DbSet<UnitOfMeasure> UnitsOfMeasure { get; set; }
        public DbSet<Client> Clients { get; set; }
        public DbSet<Balance> Balances { get; set; }
        public DbSet<ReceiptDocument> ReceiptDocuments { get; set; }
        public DbSet<ReceiptItem> ReceiptItems { get; set; }
        public DbSet<ShipmentDocument> ShipmentDocuments { get; set; }
        public DbSet<ShipmentItem> ShipmentItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Resource configurations
            modelBuilder.Entity<Resource>()
                .HasIndex(r => r.Name)
                .IsUnique();

            // UnitOfMeasure configurations
            modelBuilder.Entity<UnitOfMeasure>()
                .HasIndex(u => u.Name)
                .IsUnique();

            // Client configurations
            modelBuilder.Entity<Client>()
                .HasIndex(c => c.Name)
                .IsUnique();

            // Balance configurations
            modelBuilder.Entity<Balance>()
                .HasIndex(b => new { b.ResourceId, b.UnitOfMeasureId })
                .IsUnique();

            // ReceiptDocument configurations
            modelBuilder.Entity<ReceiptDocument>()
                .HasIndex(r => r.Number)
                .IsUnique();

            modelBuilder.Entity<ReceiptDocument>()
                .HasMany(r => r.Items)
                .WithOne(i => i.ReceiptDocument)
                .HasForeignKey(i => i.ReceiptDocumentId)
                .OnDelete(DeleteBehavior.Cascade);

            // ShipmentDocument configurations
            modelBuilder.Entity<ShipmentDocument>()
                .HasIndex(s => s.Number)
                .IsUnique();

            modelBuilder.Entity<ShipmentDocument>()
                .HasMany(s => s.Items)
                .WithOne(i => i.ShipmentDocument)
                .HasForeignKey(i => i.ShipmentDocumentId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
