import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";

import { getAiEnvironment } from "@/lib/ai/environment";

const OPENAI_TIMEOUT_MS = 24_000;

export type AIErrorCode =
  | "MISSING_API_KEY"
  | "RATE_LIMITED"
  | "TIMEOUT"
  | "MODEL_RESPONSE_INVALID"
  | "PROVIDER_ERROR";

export class AIServiceError extends Error {
  readonly code: AIErrorCode;
  readonly status: number;
  readonly retryable: boolean;

  constructor(
    message: string,
    options: { code: AIErrorCode; status: number; retryable: boolean },
  ) {
    super(message);
    this.name = "AIServiceError";
    this.code = options.code;
    this.status = options.status;
    this.retryable = options.retryable;
  }
}

function createClient(): { client: OpenAI; model: string } {
  if (typeof window !== "undefined") {
    throw new AIServiceError("OpenAI requests are only available on the server.", {
      code: "PROVIDER_ERROR",
      status: 500,
      retryable: false,
    });
  }

  const environment = getAiEnvironment();
  if (!environment.OPENAI_API_KEY) {
    throw new AIServiceError(
      "OPENAI_API_KEY is not configured. AgentCrash is using its deterministic fallback.",
      { code: "MISSING_API_KEY", status: 503, retryable: false },
    );
  }

  return {
    client: new OpenAI({
      apiKey: environment.OPENAI_API_KEY,
      timeout: OPENAI_TIMEOUT_MS,
      maxRetries: 1,
    }),
    model: environment.OPENAI_MODEL,
  };
}

function friendlyProviderError(error: unknown): AIServiceError {
  if (error instanceof AIServiceError) return error;

  if (error instanceof OpenAI.APIError) {
    if (error.status === 429) {
      return new AIServiceError(
        "The AI service is rate-limited right now. A deterministic fallback was used for this stage.",
        { code: "RATE_LIMITED", status: 503, retryable: true },
      );
    }
    if (error.status === 408 || error.status === 504) {
      return new AIServiceError(
        "The AI service timed out. A deterministic fallback was used for this stage.",
        { code: "TIMEOUT", status: 504, retryable: true },
      );
    }
    return new AIServiceError(
      "The AI service could not complete this stage. A deterministic fallback was used.",
      {
        code: "PROVIDER_ERROR",
        status: error.status && error.status >= 500 ? 503 : 502,
        retryable: Boolean(error.status && error.status >= 500),
      },
    );
  }

  if (error instanceof Error && /timeout|timed out|abort/i.test(error.message)) {
    return new AIServiceError(
      "The AI service timed out. A deterministic fallback was used for this stage.",
      { code: "TIMEOUT", status: 504, retryable: true },
    );
  }

  return new AIServiceError(
    "The model returned an invalid structured response. A deterministic fallback was used for this stage.",
    { code: "MODEL_RESPONSE_INVALID", status: 502, retryable: true },
  );
}

type StructuredRequest<TSchema extends z.ZodType> = {
  schema: TSchema;
  schemaName: string;
  developerPrompt: string;
  payload: unknown;
  maxOutputTokens?: number;
};

export async function requestStructuredOutput<TSchema extends z.ZodType>({
  schema,
  schemaName,
  developerPrompt,
  payload,
  maxOutputTokens = 3_500,
}: StructuredRequest<TSchema>): Promise<z.output<TSchema>> {
  const { client, model } = createClient();

  const attempt = async (repairInstruction?: string) => {
    const response = await client.responses.parse({
      model,
      store: false,
      max_output_tokens: maxOutputTokens,
      input: [
        {
          role: "developer",
          content: repairInstruction
            ? `${developerPrompt}\n\nREPAIR INSTRUCTION: ${repairInstruction}`
            : developerPrompt,
        },
        {
          role: "user",
          content: JSON.stringify(payload),
        },
      ],
      text: {
        format: zodTextFormat(schema, schemaName),
      },
    });

    if (response.output_parsed === null) {
      throw new AIServiceError("The model did not return parseable structured output.", {
        code: "MODEL_RESPONSE_INVALID",
        status: 502,
        retryable: true,
      });
    }

    return schema.parse(response.output_parsed);
  };

  try {
    return await attempt();
  } catch (error) {
    const mapped = friendlyProviderError(error);
    if (mapped.code !== "MODEL_RESPONSE_INVALID") throw mapped;
  }

  try {
    return await attempt(
      "The prior output failed validation. Return one complete object matching the provided schema exactly. Do not add keys or prose outside the object.",
    );
  } catch (error) {
    throw friendlyProviderError(error);
  }
}

