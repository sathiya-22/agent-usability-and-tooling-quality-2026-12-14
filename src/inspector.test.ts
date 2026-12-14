import test from 'node:test';
import assert from 'node:assert';
import { MCPInspector } from './inspector.js';
import { MCPToolDefinition } from './types.js';

test('MCPInspector catches invalid tool names', () => {
  const tools: MCPToolDefinition[] = [
    {
      name: "bad name with spaces",
      description: "A valid description for test.",
      inputSchema: { type: "object", properties: { a: { type: "string", description: "test" } } }
    }
  ];

  const inspector = new MCPInspector('TestServer', tools);
  const report = inspector.inspect();

  assert.strictEqual(report.passed, false);
  assert.strictEqual(report.findings.some(f => f.category === 'ROBUSTNESS'), true);
});

test('MCPInspector passes well-formed tools', () => {
  const tools: MCPToolDefinition[] = [
    {
      name: "get_weather",
      description: "Retrieves current weather for a specified location.",
      inputSchema: {
        type: "object",
        properties: {
          location: { type: "string", description: "City name" }
        },
        required: ["location"]
      }
    }
  ];

  const inspector = new MCPInspector('GoodServer', tools);
  const report = inspector.inspect();

  assert.strictEqual(report.passed, true);
  assert.strictEqual(report.findings.length, 0);
});
