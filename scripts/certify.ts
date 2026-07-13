import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const basePath = path.resolve(__dirname, '..');

interface StepResult {
  step: string;
  status: 'PASS' | 'FAIL';
  log: string;
}

function runCommand(name: string, cmd: string): StepResult {
  console.log(`[Running Step] ${name}...`);
  try {
    const stdout = execSync(cmd, { cwd: basePath, stdio: 'pipe' }).toString();
    console.log(`[🟢 PASS] ${name}`);
    return { step: name, status: 'PASS', log: stdout };
  } catch (error: any) {
    console.log(`[🔴 FAIL] ${name}`);
    const log = error.stdout?.toString() || error.message || String(error);
    console.error(log);
    return { step: name, status: 'FAIL', log };
  }
}

function runCertify() {
  console.log('====================================================');
  console.log('Starting Retail OS V2 Bounded Context Certification...');
  console.log('====================================================');

  const results: StepResult[] = [];

  // Step 1: Architecture Audit
  results.push(runCommand('Architecture Audit', 'tsx scripts/architecture-audit.ts'));

  // Step 2: ADR Check
  results.push(runCommand('ADR Validator', 'tsx scripts/adr-check.ts'));

  // Step 3: Dependency Graph Audit
  results.push(runCommand('Dependency Graph Audit', 'tsx scripts/dependency-graph.ts'));

  // Step 4: Test Execution
  results.push(runCommand('Vitest Core Test Suites', 'npx vitest run packages/procurement packages/integration'));

  // Step 5: Monorepo Compilation
  results.push(runCommand('Monorepo Build Compilation', 'pnpm -r build'));

  // Generate compliance report
  const genDir = path.join(basePath, 'docs/generated');
  if (!fs.existsSync(genDir)) {
    fs.mkdirSync(genDir, { recursive: true });
  }

  let md = `# Generated Bounded Context Certification Report\n\n`;
  md += `*Generated automatically on: ${new Date().toISOString()}*\n\n`;
  md += `This report verifies all automated quality gates for the active bounded context module.\n\n`;
  md += `## 1. Compliance Pipeline Summary\n\n`;
  md += `| Verification Step | Status | Log Summary |\n`;
  md += `| :--- | :---: | :--- |\n`;

  let totalFailed = 0;
  for (const res of results) {
    const badge = res.status === 'PASS' ? '🟢 PASS' : '🔴 FAIL';
    if (res.status === 'FAIL') {
      totalFailed++;
    }
    const truncatedLog = res.log.length > 500 ? res.log.substring(0, 500) + '...\n[Log Truncated]' : res.log;
    md += `| ${res.step} | **${badge}** | \`\`\`text\n${truncatedLog}\n\`\`\` |\n`;
  }

  md += `\n---\n\n`;
  md += `## 2. Certification Decision\n\n`;
  if (totalFailed === 0) {
    md += `> [!IMPORTANT]\n`;
    md += `> **CERTIFICATION STATUS: APPROVED**\n`;
    md += `> The active bounded context has passed all 20+ architectural checks, ADR validation constraints, unit/integration scenarios, and workspace build compiles cleanly. It is cleared for FREEZE.\n`;
  } else {
    md += `> [!CAUTION]\n`;
    md += `> **CERTIFICATION STATUS: REJECTED**\n`;
    md += `> Automated quality gates encountered failures. Correct the issues listed in the logs and re-run certification.\n`;
  }

  fs.writeFileSync(path.join(genDir, 'CertificationReport.md'), md);
  console.log('====================================================');
  console.log(`Certification finished. Failed steps: ${totalFailed}.`);
  console.log(`Report generated successfully at: docs/generated/CertificationReport.md`);
  console.log('====================================================');

  if (totalFailed > 0) {
    process.exit(1);
  }
}

runCertify();
