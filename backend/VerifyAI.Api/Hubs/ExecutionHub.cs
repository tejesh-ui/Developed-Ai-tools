using System.Threading.Tasks;
using Microsoft.AspNetCore.SignalR;

namespace VerifyAI.Api.Hubs
{
    public class ExecutionHub : Hub
    {
        public async Task JoinProjectStream(string projectId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"project_{projectId}");
        }

        public async Task LeaveProjectStream(string projectId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"project_{projectId}");
        }
    }
}
