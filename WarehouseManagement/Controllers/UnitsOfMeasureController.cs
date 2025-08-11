using Microsoft.AspNetCore.Mvc;
using WarehouseManagement.DTOs;
using WarehouseManagement.Services;

namespace WarehouseManagement.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UnitsOfMeasureController : ControllerBase
    {
        private readonly IUnitOfMeasureService _unitOfMeasureService;

        public UnitsOfMeasureController(IUnitOfMeasureService unitOfMeasureService)
        {
            _unitOfMeasureService = unitOfMeasureService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool includeArchived = false)
        {
            var units = await _unitOfMeasureService.GetAllAsync(includeArchived);
            return Ok(units);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var unit = await _unitOfMeasureService.GetByIdAsync(id);
            return Ok(unit);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateUnitOfMeasureDto dto)
        {
            var unit = await _unitOfMeasureService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = unit.Id }, unit);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateUnitOfMeasureDto dto)
        {
            var unit = await _unitOfMeasureService.UpdateAsync(id, dto);
            return Ok(unit);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _unitOfMeasureService.DeleteAsync(id);
            return NoContent();
        }
    }
}
