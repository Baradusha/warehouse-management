using Microsoft.AspNetCore.Mvc;
using WarehouseManagement.DTOs;
using WarehouseManagement.Services;

namespace WarehouseManagement.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReceiptDocumentsController : ControllerBase
    {
        private readonly IReceiptDocumentService _receiptDocumentService;

        public ReceiptDocumentsController(IReceiptDocumentService receiptDocumentService)
        {
            _receiptDocumentService = receiptDocumentService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] ReceiptFilterDto? filter = null)
        {
            var receipts = await _receiptDocumentService.GetAllAsync(filter);
            return Ok(receipts);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var receipt = await _receiptDocumentService.GetByIdAsync(id);
            return Ok(receipt);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateReceiptDocumentDto dto)
        {
            var receipt = await _receiptDocumentService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = receipt.Id }, receipt);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateReceiptDocumentDto dto)
        {
            var receipt = await _receiptDocumentService.UpdateAsync(id, dto);
            return Ok(receipt);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _receiptDocumentService.DeleteAsync(id);
            return NoContent();
        }
    }
}
