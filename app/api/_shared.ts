import { ApiRequestError, issueDetails } from "@/lib/validation";
import { AIServiceError } from "@/lib/ai/openai";

const JSON_HEADERS = {
  "cache-control": "no-store",
  "content-type": "application/json; charset=utf-8",
  "x-content-type-options": "nosniff",
} as const;

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

export function apiErrorResponse(error: unknown): Response {
  if (error instanceof ApiRequestError) {
    return jsonResponse(
      {
        error: {
          code: error.code,
          message: error.message,
          details: issueDetails(error.issues),
        },
      },
      error.status,
    );
  }

  if (error instanceof AIServiceError) {
    return jsonResponse(
      {
        error: {
          code: error.code,
          message: error.message,
          retryable: error.retryable,
        },
      },
      error.status,
    );
  }

  return jsonResponse(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "AgentCrash could not complete this request. Please retry with a smaller prompt.",
      },
    },
    500,
  );
}

