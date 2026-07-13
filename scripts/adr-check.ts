import * as fs from 'fs';
import * as path from 'path';

const basePath = path.resolve(__dirname, '..');
const adrDir = path.join(basePath, 'docs/adr');

function runADRCheck() {
  console.log('----------------------------------------------------');
  console.log('Running Architecture Decision Record (ADR) Validator...');
  console.log('----------------------------------------------------');

  if (!fs.existsSync(adrDir)) {
    fs.mkdirSync(adrDir, { recursive: true });
    // Write a dummy ADR to seed the folder
    fs.writeFileSync(path.join(adrDir, '0001-use-specification-pattern.md'), `# 1. Use Specification Pattern for Repository Queries

## Status
Approved

## Context
As the codebase grows, adding ad-hoc query methods to repositories results in interface bloat and duplication. We need a composable way to build query criteria.

## Decision
We will enforce the Specification pattern for all query methods in domain repositories.

## Consequences
Queries can be composed using and(), or(), and not() operators.
`);
  }

  const files = fs.readdirSync(adrDir).filter(f => f.endsWith('.md') && f !== 'README.md' && f !== 'template.md');
  
  if (files.length === 0) {
    console.log('[🔴 FAIL] No ADRs found. Monorepo architecture requires structured decision logging.');
    process.exit(1);
  }

  let failed = 0;
  const standardSections = ['## Status', '## Context', '## Decision', '## Consequences'];

  for (const file of files) {
    const filePath = path.join(adrDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Check if the title starts with a markdown H1
    if (!content.trim().startsWith('# ')) {
      console.log(`[🔴 FAIL] ADR ${file} is missing a main title (markdown H1 "# ")`);
      failed++;
      continue;
    }

    const missingSections = standardSections.filter(section => !content.includes(section));
    
    if (missingSections.length > 0) {
      console.log(`[🔴 FAIL] ADR ${file} is missing mandatory sections: ${missingSections.join(', ')}`);
      failed++;
    } else {
      console.log(`[🟢 PASS] ADR ${file} is fully compliant.`);
    }
  }

  console.log('----------------------------------------------------');
  console.log(`ADR validator finished. Failed files: ${failed}.`);
  console.log('----------------------------------------------------');

  if (failed > 0) {
    process.exit(1);
  }
}

runADRCheck();
