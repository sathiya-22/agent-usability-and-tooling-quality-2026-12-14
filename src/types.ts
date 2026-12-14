export interface MCPToolDefinition {
  name: string;
  description?: string;
  inputSchema: {
    type: string;
    properties?: Record<string, any>;
    required?: string[];
    [key: string]: any;
  };
}

export interface InspectorFinding {
  toolName: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  category: 'SCHEMA' | 'DOCUMENTATION' | 'ROBUSTNESS';
  message: string;
  recommendation: string;
}

export interface InspectionReport {
  serverName: string;
  toolsAnalyzed: number;
  findings: InspectorFinding[];
  passed: boolean;
}

export interface LLMAdapter {
  complete(prompt: string, toolContext: MCPToolDefinition[]): Promise<string>;
}
