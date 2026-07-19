import { apiErrorResponse, jsonResponse } from "@/app/api/_shared";
import { runCrashTestPipeline } from "@/lib/ai/pipeline";
import { CrashTestRequestSchema } from "@/lib/schemas/crash-test";
import { parseJsonBody } from "@/lib/validation";

export async function POST(request: Request): Promise<Response> {
  try {
    const { demoMode, ...agent } = await parseJsonBody(
      request,
      CrashTestRequestSchema,
    );
    const output = await runCrashTestPipeline(agent, { demoMode });
    return jsonResponse(output);
  } catch (error) {
    return apiErrorResponse(error);
  }
}
