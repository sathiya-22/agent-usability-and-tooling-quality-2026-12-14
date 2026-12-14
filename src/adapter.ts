import { LLMAdapter, MCPToolDefinition } from './types.js';

/**
 * Fixture-based LLM Adapter for zero-key deterministic testing and demonstration.
 */
export class FixtureLLMAdapter implements LLMAdapter {
  private cannedResponses: Record<string, string>;

  constructor(cannedResponses?: Record<string, string>) {
    this.cannedResponses = cannedResponses || {
      default: JSON.stringify({
        thought: "I will invoke the query_database tool with a valid SQL query.",
        tool_call: { name: "query_database", arguments: { sql: "SELECT * FROM users LIMIT 5;" } }
      })
    };
  }

  async complete(prompt: string, toolContext: MCPToolDefinition[]): Promise<string> {
    // Return canned response simulating an agent reasoning over the tools
    return this.cannedResponses[prompt] || this.cannedResponses['default'];
  }
}

/**
 * Optional Gemini Adapter using plain REST or official SDK if GEMINI_API_KEY is present.
 */
export class GeminiAdapter implements LLMAdapter {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async complete(prompt: string, toolContext: MCPToolDefinition[]): Promise<string> {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;
    
    const body = {
      contents: [{
        parts: [{
          text: `You are an AI agent with access to these tools:\n${JSON.stringify(toolContext, null, 2)}\n\nUser request: ${prompt}\nRespond with valid JSON representing your tool call.`
        }]
      }]
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  }
}

export function createLLMAdapter(): LLMAdapter {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    console.log('[mcp-shield] Detected GEMINI_API_KEY. Using live Gemini adapter.');
    return new GeminiAdapter(apiKey);
  } else {
    console.log('[mcp-shield] No GEMINI_API_KEY found. Using offline fixture adapter (zero-key mode).');
    return new FixtureLLMAdapter();
  }
}
