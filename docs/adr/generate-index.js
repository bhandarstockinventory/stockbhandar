const fs = require('fs');
const path = require('path');

const adrDir = path.join(__dirname);
const indexPath = path.join(adrDir, 'README.md');

function generateIndex() {
  const files = fs.readdirSync(adrDir).filter(f => f.endsWith('.md') && f !== 'README.md' && f !== 'template.md');
  
  let content = '# Architecture Decision Records (ADR) Index\n\n';
  content += '| ID | Title | Date | Status |\n';
  content += '|---|---|---|---|\n';

  files.forEach(file => {
    const filePath = path.join(adrDir, file);
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    // Parse metadata
    const titleMatch = fileContent.match(/^# (ADR-\d+: .+)$/m);
    const dateMatch = fileContent.match(/^\*\*Date\*\*: (.+)$/m);
    const statusMatch = fileContent.match(/^\*\*Status\*\*: (.+)$/m);

    const title = titleMatch ? titleMatch[1] : file;
    const date = dateMatch ? dateMatch[1] : 'Unknown';
    const status = statusMatch ? statusMatch[1] : 'Unknown';
    const id = file.split('-')[0];

    content += `| [${id}](./${file}) | ${title.replace(`ADR-${id}: `, '')} | ${date} | ${status} |\n`;
  });

  fs.writeFileSync(indexPath, content);
  console.log('ADR Index generated at docs/adr/README.md');
}

generateIndex();
