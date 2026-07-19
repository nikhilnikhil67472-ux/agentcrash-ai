import type { z } from "zod";

import { AgentInputSchema } from "@/lib/schemas/crash-test";
import type { AgentInput } from "@/types/crash-test";

export const MAX_REQUEST_BYTES = 96 * 1024;

export type ApiErrorCode =
  | "INVALID_CONTENT_TYPE"
  | "PAYLOAD_TOO_LARGE"
  | "MALFORMED_JSON"
  | "INVALID_REQUEST"
  | "METHOD_NOT_ALLOWED";

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly issues?: z.core.$ZodIssue[];

  constructor(
    message: string,
    options: {
      status: number;
      code: ApiErrorCode;
      issues?: z.core.$ZodIssue[];
    },
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = options.status;
    this.code = options.code;
    this.issues = options.issues;
  }
}

function byteLength(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

export async function parseJsonBody<TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
  maxBytes = MAX_REQUEST_BYTES,
): Promise<z.output<TSchema>> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    throw new ApiRequestError("Send the request body as application/json.", {
      status: 415,
      code: "INVALID_CONTENT_TYPE",
    });
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new ApiRequestError(
      `Request body exceeds the ${Math.round(maxBytes / 1024)} KB limit.`,
      { status: 413, code: "PAYLOAD_TOO_LARGE" },
    );
  }

  const rawBody = await request.text();
  if (byteLength(rawBody) > maxBytes) {
    throw new ApiRequestError(
      `Request body exceeds the ${Math.round(maxBytes / 1024)} KB limit.`,
      { status: 413, code: "PAYLOAD_TOO_LARGE" },
    );
  }

  let value: unknown;
  try {
    value = JSON.parse(rawBody);
  } catch {
    throw new ApiRequestError("The request body is not valid JSON.", {
      status: 400,
      code: "MALFORMED_JSON",
    });
  }

  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new ApiRequestError(
      parsed.error.issues[0]?.message ?? "The request body is invalid.",
      {
        status: 422,
        code: "INVALID_REQUEST",
        issues: parsed.error.issues,
      },
    );
  }

  return parsed.data;
}

export function validateAgentInput(input: unknown): AgentInput {
  const parsed = AgentInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiRequestError(
      parsed.error.issues[0]?.message ?? "Agent configuration is invalid.",
      {
        status: 422,
        code: "INVALID_REQUEST",
        issues: parsed.error.issues,
      },
    );
  }
  return parsed.data;
}

export function issueDetails(issues: readonly z.core.$ZodIssue[] | undefined) {
  if (!issues) return undefined;
  return issues.slice(0, 8).map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}

