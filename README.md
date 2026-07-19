# AgentCrash

> Crash-test your AI agent before real users do.

AgentCrash is an AI-agent reliability testing laboratory. It generates synthetic users, stress-tests an agent through multi-turn conversations, locates exact failure points, patches the system prompt, and re-runs comparable tests to quantify improvement.

## Project status

Active hackathon build. The production application, deterministic demo, AI pipeline, tests, and deployment guide are being developed in this repository.

## Planned stack

- Next.js App Router and strict TypeScript
- Tailwind CSS
- OpenAI Responses API with Zod-validated structured outputs
- Vitest
- Vercel-compatible server routes

## Security baseline

API keys stay server-side. Local environment files, generated build output, caches, and credentials are excluded from Git. A deterministic demo mode will keep the complete experience usable without an API key.

## License

MIT
