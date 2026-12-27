const fs = require('fs');
const baseDir = process.argv[2] || '.';
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = dir + '\\' + e.name;
    if (e.isDirectory()) walk(p);
    else console.log(p);
  }
}
walk(baseDir);
