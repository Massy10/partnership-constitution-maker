
import fs from 'fs';
const content = fs.readFileSync('src/services/gemini.js', 'utf8');
const lines = content.split('\n');
const out = `
L145: ${JSON.stringify(lines[144].trim())}
L152: ${JSON.stringify(lines[151].trim())}
L189: ${JSON.stringify(lines[188].trim())}
L196: ${JSON.stringify(lines[195].trim())}
`;
fs.writeFileSync('debug_output.txt', out);
