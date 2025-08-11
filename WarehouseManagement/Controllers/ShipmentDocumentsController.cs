using Microsoft.AspNetCore.Mvc;
using WarehouseManagement.DTOs;
using WarehouseManagement.Services;

namespace WarehouseManagement.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ShipmentDocumentsController : ControllerBase
    {
        private readonly IShipmentDocumentService _shipmentDocumentService;

        public ShipmentDocumentsController(IShipmentDocumentService shipmentDocumentService)
        {
            _shipmentDocumentService = shipmentDocumentService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] ShipmentFilterDto? filter = null)
        {
            var shipments = await _shipmentDocumentService.GetAllAsync(filter);
            return Ok(shipments);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var shipment = await _shipmentDocumentService.GetByIdAsync(id);
            return Ok(shipment);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateShipmentDocumentDto dto)
        {
            var shipment = await _shipmentDocumentService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = shipment.Id }, shipment);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateShipmentDocumentDto dto)
        {
            var shipment = await _shipmentDocumentService.UpdateAsync(id, dto);
            return Ok(shipment);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _shipmentDocumentService.DeleteAsync(id);
            return NoContent();
        }

        [HttpPost("{id}/sign")]
        public async Task<IActionResult> Sign(int id)
        {
            var shipment = await _shipmentDocumentService.SignAsync(id);
            return Ok(shipment);
        }

        [HttpPost("{id}/revoke")]
        public async Task<IActionResult> Revoke(int id)
        {
            var shipment = await _shipmentDocumentService.RevokeAsync(id);
            return Ok(shipment);
        }
    }
}
