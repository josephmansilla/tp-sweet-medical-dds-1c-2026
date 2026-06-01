const fs = require('fs');
const path = require('path');
const dir = 'server/schemas';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  const match = content.match(/[A-Za-z0-9_]+Schema\.loadClass\(([A-Za-z0-9_]+)\);?/);
  if (match) {
    const className = match[1];
    content = content.replace(match[0], '');
    const importRegex = new RegExp(`import\\s+\\{\\s*${className}\\s*\\}\\s+from\\s+["'].*["'];?\\r?\\n?`);
    content = content.replace(importRegex, '');
    fs.writeFileSync(filePath, content);
  }
});
