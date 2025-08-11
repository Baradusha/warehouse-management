using System.Net;
using System.Text.Json;
using WarehouseManagement.Exceptions;

namespace WarehouseManagement.Middleware
{
    public class ExceptionHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionHandlingMiddleware> _logger;

        public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                await HandleExceptionAsync(context, ex);
            }
        }

        private async Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            _logger.LogError(exception, "An unhandled exception occurred");

            var statusCode = HttpStatusCode.InternalServerError;
            var message = "An unexpected error occurred.";

            if (exception is BusinessRuleException businessRuleException)
            {
                statusCode = HttpStatusCode.BadRequest;
                message = businessRuleException.Message;
            }
            else if (exception is NotFoundException notFoundException)
            {
                statusCode = HttpStatusCode.NotFound;
                message = notFoundException.Message;
            }
            else if (exception is DuplicateEntityException duplicateEntityException)
            {
                statusCode = HttpStatusCode.Conflict;
                message = duplicateEntityException.Message;
            }

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)statusCode;

            var response = JsonSerializer.Serialize(new { message });
            await context.Response.WriteAsync(response);
        }
    }
}
