import { MCPToolDefinition } from '../src/types.js';

export const sampleServerName = "FragileLegacyServer";

export const sampleTools: MCPToolDefinition[] = [
  {
    name: "query_database",
    description: "Executes a SQL query against the internal database.",
    inputSchema: {
      type: "object",
      properties: {
        sql: {
          type: "string"
          // Missing description!
        }
      },
      required: ["sql"]
    }
  },
  {
    name: "bad tool name with spaces",
    description: "Does something.",
    inputSchema: {
      type: "invalid_type_string",
      properties: {}
    }
  },
  {
    name: "send_email",
    // Missing description!
    inputSchema: {
      type: "object",
      properties: {
        recipient: { type: "string", description: "Email address of recipient" },
        body: { type: "string", description: "Email body text" }
      },
      required: ["recipient", "body"]
    }
  }
];
