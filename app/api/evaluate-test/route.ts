import { apiErrorResponse, jsonResponse } from "@/app/api/_shared";
import { evaluateConversation } from "@/lib/ai/pipeline";
import { EvaluateTestRequestSchema } from "@/lib/schemas/crash-test";
import { parseJsonBody } from "@/lib/validation";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await parseJsonBody(request, EvaluateTestRequestSchema);
    const evaluation = await evaluateConversation(
      body.agent,
      body.scenario,
      body.conversation,
    );
    return jsonResponse({
      result: evaluation.data,
      fallbackUsed: evaluation.fallbackUsed,
      warning: evaluation.warning,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

