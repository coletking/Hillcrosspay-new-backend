const fs = require('fs-extra');
const argv = process.argv;

const prod = argv.indexOf('-p') >= 0;
const sourcePath = `./envConfig/env.${prod ? 'prod' : 'dev'}.ts`;
const destPath = `./src/config/env.ts`;
const content = fs.readFileSync(sourcePath).toString();
fs.writeFileSync(destPath, content);