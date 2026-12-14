import Ajv from 'ajv';
import { MCPToolDefinition, InspectorFinding, InspectionReport } from './types.js';

const ajv = new Ajv({ allErrors: true, strict: false });

export class MCPInspector {
  private tools: MCPToolDefinition[] = [];
  private serverName: string;

  constructor(serverName: string, tools: MCPToolDefinition[]) {
    this.serverName = serverName;
    this.tools = tools;
  }

  public inspect(): InspectionReport {
    const findings: InspectorFinding[] = [];

    for (const tool of this.tools) {
      // 1. Validate tool name format
      if (!/^[a-zA-Z0-9_-]+$/.test(tool.name)) {
        findings.push({
          toolName: tool.name,
          severity: 'ERROR',
          category: 'ROBUSTNESS',
          message: `Tool name "${tool.name}" contains invalid characters. Agents may fail to parse tool names with spaces or special symbols.`,
          recommendation: 'Use only alphanumeric characters, underscores, and hyphens in tool names.'
        });
      }

      // 2. Validate documentation quality
      if (!tool.description || tool.description.trim().length < 15) {
        findings.push({
          toolName: tool.name,
          severity: 'WARNING',
          category: 'DOCUMENTATION',
          message: `Tool "${tool.name}" has missing or extremely brief description ("${tool.description || ''}").`,
          recommendation: 'Provide a clear 1-2 sentence description explaining what the tool does, when to use it, and what it returns.'
        });
      }

      // 3. Validate inputSchema structure
      if (!tool.inputSchema || tool.inputSchema.type !== 'object') {
        findings.push({
          toolName: tool.name,
          severity: 'ERROR',
          category: 'SCHEMA',
          message: `Tool "${tool.name}" inputSchema is missing or does not have type: "object".`,
          recommendation: 'Ensure inputSchema is a valid JSON schema object with type "object".'
        });
      } else {
        // Check properties
        if (!tool.inputSchema.properties || Object.keys(tool.inputSchema.properties).length === 0) {
          findings.push({
            toolName: tool.name,
            severity: 'INFO',
            category: 'SCHEMA',
            message: `Tool "${tool.name}" has no input parameters defined in properties.`,
            recommendation: 'If the tool takes no inputs, explicitly define an empty properties object.'
          });
        } else {
          // Check parameter documentation
          for (const [propName, propDef] of Object.entries(tool.inputSchema.properties)) {
            const propObj = propDef as any;
            if (!propObj.description) {
              findings.push({
                toolName: tool.name,
                severity: 'WARNING',
                category: 'DOCUMENTATION',
                message: `Parameter "${propName}" in tool "${tool.name}" lacks a description.`,
                recommendation: `Add a description to parameter "${propName}" so the LLM understands expected formats and values.`
              });
            }
            if (!propObj.type) {
              findings.push({
                toolName: tool.name,
                severity: 'ERROR',
                category: 'SCHEMA',
                message: `Parameter "${propName}" in tool "${tool.name}" lacks a declared data type.`,
                recommendation: `Specify a JSON type (string, number, boolean, array, object) for "${propName}".`
              });
            }
          }
        }

        // Test compile schema to ensure validity
        try {
          ajv.compile(tool.inputSchema);
        } catch (err: any) {
          findings.push({
            toolName: tool.name,
            severity: 'ERROR',
            category: 'SCHEMA',
            message: `Tool "${tool.name}" inputSchema failed AJV compilation: ${err.message}`,
            recommendation: 'Fix malformed JSON Schema syntax.'
          });
        }
      }
    }

    const hasErrors = findings.some(f => f.severity === 'ERROR');

    return {
      serverName: this.serverName,
      toolsAnalyzed: this.tools.length,
      findings,
      passed: !hasErrors
    };
  }
}
