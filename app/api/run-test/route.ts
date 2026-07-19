import { apiErrorResponse, jsonResponse } from "@/app/api/_shared";
import { simulateConversation } from "@/lib/ai/pipeline";
import { RunTestRequestSchema } from "@/lib/schemas/crash-test";
import { parseJsonBody } from "@/lib/validation";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await parseJsonBody(request, RunTestRequestSchema);
    const systemPrompt = body.systemPrompt ?? body.agent.systemPrompt;
    const simulation = await simulateConversation(
      body.agent,
      body.scenario,
      systemPrompt,
      systemPrompt !== body.agent.systemPrompt,
    );
    return jsonResponse({
      conversation: simulation.data,
      fallbackUsed: simulation.fallbackUsed,
      warning: simulation.warning,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

