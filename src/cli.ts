import { MCPInspector } from './inspector.js';
import { sampleServerName, sampleTools } from '../fixtures/sample-mcp-server.js';
import { createLLMAdapter } from './adapter.js';

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'inspect';

  console.log('=== MCP Shield: Agentic Tooling Inspector & Hardener ===\n');

  if (command === 'inspect' || command === 'evaluate') {
    console.log(`[+] Loading MCP server definition: "${sampleServerName}"`);
    const inspector = new MCPInspector(sampleServerName, sampleTools);
    const report = inspector.inspect();

    console.log(`\n--- Inspection Report for ${report.serverName} ---`);
    console.log(`Tools Analyzed: ${report.toolsAnalyzed}`);
    console.log(`Status: ${report.passed ? 'PASSED (Ready for Agents)' : 'FAILED (Requires Hardening)'}\n`);

    console.log('Findings:');
    for (const finding of report.findings) {
      const icon = finding.severity === 'ERROR' ? '❌ [ERROR]' : finding.severity === 'WARNING' ? '⚠️ [WARNING]' : 'ℹ️ [INFO]';
      console.log(`  ${icon} Tool [${finding.toolName}] (${finding.category}): ${finding.message}`);
      console.log(     `     💡 Recommendation: ${finding.recommendation}`);
    }

    if (command === 'evaluate') {
      console.log('\n--- Running Agent Tool-Call Simulation ---');
      const adapter = createLLMAdapter();
      const prompt = "Retrieve the first 5 users from the database.";
      console.log(`Prompt: "${prompt}"`);
      try {
        const response = await adapter.complete(prompt, sampleTools);
        console.log(`Agent Simulation Output:\n${response}`);
      } catch (err: any) {
        console.error(`Simulation failed: ${err.message}`);
      }
    }

    if (!report.passed) {
      process.exit(1);
    }
  } else {
    console.log(`Unknown command: ${command}`);
    console.log('Usage: mcp-shield [inspect|evaluate]');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
