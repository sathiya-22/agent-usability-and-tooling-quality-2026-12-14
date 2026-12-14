# MCP Inspector & Hardener (mcp-shield)

## The Real Problem
Developers building agentic systems using the Model Context Protocol (MCP) face severe tooling quality issues. MCP servers frequently expose tools with:
- Invalid or incomplete JSON schemas.
- Undocumented parameters or ambiguous type definitions.
- Non-standard error codes or missing error handling.
- Silent failures during tool invocation from LLM agents.

This leads to endless prompt engineering hacks, fragile agent loops, and wasted developer hours diagnosing why an LLM agent cannot parse or successfully invoke a registered MCP tool.

## Why this Project Shape?
We chose a **TypeScript CLI / Local Inspection Library** because MCP is primarily a JSON-RPC transport protocol running over stdio or SSE. A Node/TypeScript package allows direct inspection of MCP server handshakes, schema validation against JSON Schema draft specs, live simulation of LLM tool-calling payloads against local servers, and automated hardening reports—all without requiring a heavy external runtime or cloud service.

## Setup & Usage (Zero API Keys Required)

1. Install dependencies:
```bash
npm install
```

2. Run the test suite against the built-in mock MCP server fixture (zero API keys):
```bash
npm test
```

3. Inspect and harden a local MCP server configuration:
```bash
npm run inspect -- --server ./fixtures/sample-mcp-server.js
```

## Optional Real-LLM Adapter
While `mcp-shield` is primarily an algorithmic schema validator and protocol fuzzer, it includes an optional Gemini-backed adapter (`GEMINI_API_KEY`) to evaluate whether an actual LLM can successfully reason about and invoke the inspected tools based on their generated documentation.

To enable (optional):
```bash
export GEMINI_API_KEY=your_key_here
npm run evaluate -- --server ./fixtures/sample-mcp-server.js
```
If not provided, the system falls back entirely to deterministic synthetic test cases.
