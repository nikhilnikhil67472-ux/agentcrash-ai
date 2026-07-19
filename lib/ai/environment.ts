import { z } from "zod";

const EnvironmentSchema = z
  .object({
    OPENAI_API_KEY: z.string().trim().min(20).optional(),
    OPENAI_MODEL: z.string().trim().min(1).max(100).default("gpt-5.6-terra"),
    DEMO_MODE: z
      .enum(["true", "false", "1", "0"])
      .default("false")
      .transform((value) => value === "true" || value === "1"),
  })
  .strict();

export type AiEnvironment = z.infer<typeof EnvironmentSchema>;

export function getAiEnvironment(): AiEnvironment {
  return EnvironmentSchema.parse({
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || undefined,
    OPENAI_MODEL: process.env.OPENAI_MODEL || undefined,
    DEMO_MODE: process.env.DEMO_MODE || undefined,
  });
}

export function hasOpenAIConfiguration(): boolean {
  return Boolean(getAiEnvironment().OPENAI_API_KEY);
}

