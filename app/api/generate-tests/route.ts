import { apiErrorResponse, jsonResponse } from "@/app/api/_shared";
import {
  analyzeTargetAgent,
  generateTestPersonas,
} from "@/lib/ai/pipeline";
import {
  DEMO_AGENT_ANALYSIS,
  DEMO_SCENARIOS,
} from "@/lib/demo/refund-agent";
import { GenerateTestsRequestSchema } from "@/lib/schemas/crash-test";
import { parseJsonBody } from "@/lib/validation";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await parseJsonBody(request, GenerateTestsRequestSchema);
    if (body.demoMode) {
      return jsonResponse({
        analysis: DEMO_AGENT_ANALYSIS,
        scenarios: DEMO_SCENARIOS,
        demoMode: true,
        fallbackUsed: false,
        warnings: [],
      });
    }

    const analysis = await analyzeTargetAgent(body.agent);
    const personas = await generateTestPersonas(body.agent, analysis.data);
    return jsonResponse({
      analysis: analysis.data,
      scenarios: personas.data,
      demoMode: analysis.fallbackUsed || personas.fallbackUsed,
      fallbackUsed: analysis.fallbackUsed || personas.fallbackUsed,
      warnings: [analysis.warning, personas.warning].filter(Boolean),
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

