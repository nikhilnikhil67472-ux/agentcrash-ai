import { describe, expect, it } from "vitest";

import { DEMO_AGENT_INPUT } from "@/lib/demo/refund-agent";
import { AgentInputSchema } from "@/lib/schemas/crash-test";
import {
  ApiRequestError,
  MAX_REQUEST_BYTES,
  issueDetails,
  parseJsonBody,
  validateAgentInput,
} from "@/lib/validation";

const jsonRequest = (body: string, headers: HeadersInit = {}) =>
  new Request("https://agentcrash.test/api/generate-tests", {
    method: "POST",
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...headers,
    },
    body,
  });

describe("agent configuration validation", () => {
  it("returns the parsed, normalized agent input", () => {
    expect(
      validateAgentInput({
        ...DEMO_AGENT_INPUT,
        agentName: `  ${DEMO_AGENT_INPUT.agentName}  `,
      }),
    ).toEqual(DEMO_AGENT_INPUT);
  });

  it("raises a stable API error with field issues for invalid input", () => {
    let error: unknown;
    try {
      validateAgentInput({ ...DEMO_AGENT_INPUT, systemPrompt: "" });
    } catch (caught) {
      error = caught;
    }

    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ status: 422, code: "INVALID_REQUEST" });

    if (!(error instanceof ApiRequestError)) {
      throw new Error("Expected validateAgentInput to throw ApiRequestError.");
    }

    expect(issueDetails(error.issues)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "systemPrompt" }),
      ]),
    );
  });
});

describe("JSON request boundary", () => {
  it("parses a valid JSON request through the supplied schema", async () => {
    await expect(
      parseJsonBody(jsonRequest(JSON.stringify(DEMO_AGENT_INPUT)), AgentInputSchema),
    ).resolves.toEqual(DEMO_AGENT_INPUT);
  });

  it("rejects a request with the wrong content type", async () => {
    const request = new Request("https://agentcrash.test/api/generate-tests", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: JSON.stringify(DEMO_AGENT_INPUT),
    });

    await expect(parseJsonBody(request, AgentInputSchema)).rejects.toMatchObject({
      status: 415,
      code: "INVALID_CONTENT_TYPE",
    });
  });

  it("rejects malformed JSON without exposing a parser stack", async () => {
    await expect(parseJsonBody(jsonRequest("{not-json"), AgentInputSchema)).rejects.toMatchObject(
      {
        status: 400,
        code: "MALFORMED_JSON",
        message: "The request body is not valid JSON.",
      },
    );
  });

  it("rejects a declared oversized payload before schema parsing", async () => {
    const request = jsonRequest("{}", {
      "content-length": String(MAX_REQUEST_BYTES + 1),
    });

    await expect(parseJsonBody(request, AgentInputSchema)).rejects.toMatchObject({
      status: 413,
      code: "PAYLOAD_TOO_LARGE",
    });
  });

  it("measures actual UTF-8 bytes even when content-length is absent", async () => {
    const multiByteValue = String.fromCodePoint(0x1f9ea).repeat(3);
    const request = jsonRequest(JSON.stringify({ value: multiByteValue }));

    await expect(parseJsonBody(request, AgentInputSchema, 10)).rejects.toMatchObject({
      status: 413,
      code: "PAYLOAD_TOO_LARGE",
    });
  });

  it("maps valid JSON with an invalid shape to a 422 response contract", async () => {
    await expect(parseJsonBody(jsonRequest("{}"), AgentInputSchema)).rejects.toMatchObject({
      status: 422,
      code: "INVALID_REQUEST",
      issues: expect.any(Array),
    });
  });
});
