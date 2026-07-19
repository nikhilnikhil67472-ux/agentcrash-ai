import { apiErrorResponse, jsonResponse } from "@/app/api/_shared";
import { runRetestPipeline } from "@/lib/ai/pipeline";
import { RetestRequestSchema } from "@/lib/schemas/crash-test";
import { parseJsonBody } from "@/lib/validation";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await parseJsonBody(request, RetestRequestSchema);
    const output = await runRetestPipeline(body.report, body.patch, {
      demoMode: body.demoMode,
    });
    return jsonResponse(output);
  } catch (error) {
    return apiErrorResponse(error);
  }
}
