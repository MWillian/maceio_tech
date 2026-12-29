using MaceioTech.Application.Interfaces;
using MaceioTech.Communication.Requests.Contact;
using MaceioTech.Communication.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace MaceioTech.Api.Controllers.Contact
{
    [Route("api/[controller]")]
    [ApiController]
    public class ContactController : ControllerBase
    {
        private readonly IContactService _contactService;

        public ContactController(IContactService contactService)
        {
            _contactService = contactService;
        }

        [HttpPost]
        [AllowAnonymous]
        [EnableRateLimiting("contact")]
        [ProducesResponseType(StatusCodes.Status202Accepted)]
        [ProducesResponseType(typeof(ResponseError), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
        public async Task<IActionResult> SendContact([FromBody] RequestContact request)
        {
            await _contactService.SendContactAsync(request);
            return Accepted(new { message = "Mensagem enviada com sucesso. Em breve entraremos em contato." });
        }
    }
}
