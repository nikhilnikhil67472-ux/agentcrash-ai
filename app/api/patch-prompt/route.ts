import { apiErrorResponse, jsonResponse } from "@/app/api/_shared";
import {
  analyzeTargetAgent,
  generatePromptPatch,
} from "@/lib/ai/pipeline";
import { PatchPromptRequestSchema } from "@/lib/schemas/crash-test";
import { parseJsonBody } from "@/lib/validation";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await parseJsonBody(request, PatchPromptRequestSchema);
    const analysis = body.analysis
      ? { data: body.analysis, fallbackUsed: false, warning: undefined }
      : await analyzeTargetAgent(body.agent);
    const patch = await generatePromptPatch(
      body.agent,
      analysis.data,
      body.results,
    );
    return jsonResponse({
      patch: patch.data,
      fallbackUsed: analysis.fallbackUsed || patch.fallbackUsed,
      warnings: [analysis.warning, patch.warning].filter(Boolean),
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

