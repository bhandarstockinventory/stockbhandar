import * as fs from 'fs';
import * as path from 'path';

const basePath = path.resolve(__dirname, '..');

interface PackageImports {
  name: string;
  relPath: string;
  imports: Set<string>;
}

function getFilesRecursively(dir: string, extension: string = '.ts'): string[] {
  let results: string[] = [];
  if (!fs.existsSync(dir)) return [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(filePath, extension));
    } else if (filePath.endsWith(extension) && !filePath.includes('.test.ts') && !filePath.includes('.spec.ts') && !filePath.includes('dist/')) {
      results.push(filePath);
    }
  }
  return results;
}

function analyzeDependencyGraph() {
  console.log('----------------------------------------------------');
  console.log('Running Retail OS Package Dependency Analyzer...');
  console.log('----------------------------------------------------');

  const packagesDir = path.join(basePath, 'packages');
  const packages = fs.readdirSync(packagesDir).filter(f => fs.statSync(path.join(packagesDir, f)).isDirectory());

  const graph: Record<string, PackageImports> = {};

  for (const pkg of packages) {
    const pkgPath = path.join(packagesDir, pkg);
    const srcPath = path.join(pkgPath, 'src');
    if (!fs.existsSync(srcPath)) continue;

    const files = getFilesRecursively(srcPath);
    const imports = new Set<string>();

    // Ignores type-only imports using negative lookahead for "type"
    const importPattern = /import\s+(?!type\b).*\s+from\s+['"]@app\/([a-zA-Z0-9_-]+)(?:\/.*)?['"]/g;

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      let match;
      while ((match = importPattern.exec(content)) !== null) {
        const targetPkg = match[1];
        if (targetPkg !== pkg) {
          imports.add(targetPkg);
        }
      }
    }

    graph[pkg] = {
      name: pkg,
      relPath: path.relative(basePath, pkgPath),
      imports
    };
  }

  // 1. Detect Circular Dependencies
  const circulars: string[][] = [];
  const visited = new Set<string>();
  const recStack = new Set<string>();

  function dfs(curr: string, path: string[]) {
    visited.add(curr);
    recStack.add(curr);
    path.push(curr);

    const node = graph[curr];
    if (node) {
      for (const neighbor of node.imports) {
        if (!visited.has(neighbor)) {
          dfs(neighbor, [...path]);
        } else if (recStack.has(neighbor)) {
          const cycleStartIdx = path.indexOf(neighbor);
          if (cycleStartIdx !== -1) {
            circulars.push([...path.slice(cycleStartIdx), neighbor]);
          }
        }
      }
    }

    recStack.delete(curr);
  }

  for (const pkg of Object.keys(graph)) {
    if (!visited.has(pkg)) {
      dfs(pkg, []);
    }
  }

  // 2. Detect Layer Violations
  // Strict Clean Architecture hierarchy
  const layerWeights: Record<string, number> = {
    'shared': 1,
    'platform': 2,
    'events': 3,
    'integration': 4,
    'database': 5,
    'local-db': 6,
    // Bounded contexts (peer domain layers)
    'identity': 7,
    'saas': 7,
    'catalog': 7,
    'inventory': 7,
    'procurement': 7,
    'crm': 7,
    'sales': 7,
    'printing': 7,
    'pos': 7,
    'accounting': 7,
    'analytics': 7,
    // Repositories layer (depends on domain contexts)
    'repositories': 10
  };

  const violations: string[] = [];
  for (const pkg of Object.keys(graph)) {
    const pkgWeight = layerWeights[pkg] || 7;
    const node = graph[pkg];
    for (const dep of node.imports) {
      const depWeight = layerWeights[dep] || 7;
      if (depWeight > pkgWeight) {
        violations.push(`Layer Violation: package "${pkg}" (Layer: ${pkgWeight}) imports "${dep}" (Layer: ${depWeight})`);
      }
    }
  }

  // Print results
  console.log(`Detected Circular Loops: ${circulars.length}`);
  for (const cycle of circulars) {
    console.log(`[🔴 FAIL] Cycle: ${cycle.join(' -> ')}`);
  }

  console.log(`Detected Layer Violations: ${violations.length}`);
  for (const violation of violations) {
    console.log(`[🔴 FAIL] ${violation}`);
  }

  // Write markdown report
  const genDir = path.join(basePath, 'docs/generated');
  if (!fs.existsSync(genDir)) {
    fs.mkdirSync(genDir, { recursive: true });
  }

  let md = `# Monorepo Bounded Context Dependency Graph Report\n\n`;
  md += `*Generated automatically on: ${new Date().toISOString()}*\n\n`;
  
  md += `## 1. Circular Dependencies\n\n`;
  if (circulars.length === 0) {
    md += `🟢 **PASS**: No cyclic package dependency loops found.\n\n`;
  } else {
    md += `🔴 **FAIL**: ${circulars.length} cyclic loops identified:\n`;
    for (const cycle of circulars) {
      md += `* \`${cycle.join(' -> ')}\`\n`;
    }
    md += '\n';
  }

  md += `## 2. Layer Violation Checks\n\n`;
  if (violations.length === 0) {
    md += `🟢 **PASS**: Layer architecture direction is fully respected.\n\n`;
  } else {
    md += `🔴 **FAIL**: ${violations.length} layer violations identified:\n`;
    for (const v of violations) {
      md += `* ${v}\n`;
    }
    md += '\n';
  }

  md += `## 3. Package Import Registry\n\n`;
  md += `| Package | Imports From |\n`;
  md += `| :--- | :--- |\n`;
  for (const pkg of Object.keys(graph).sort()) {
    const node = graph[pkg];
    md += `| **@app/${pkg}** | ${Array.from(node.imports).map(i => `@app/${i}`).join(', ') || '*None*'} |\n`;
  }

  fs.writeFileSync(path.join(genDir, 'DependencyGraph.md'), md);
  console.log('----------------------------------------------------');
  console.log('Dependency graph analysis saved to docs/generated/DependencyGraph.md');
  console.log('----------------------------------------------------');

  if (circulars.length > 0 || violations.length > 0) {
    process.exit(1);
  }
}

analyzeDependencyGraph();
