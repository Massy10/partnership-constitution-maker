
import fs from 'fs';
const content = fs.readFileSync('src/services/gemini.js', 'utf8');
const lines = content.split('\n');
// Note: 1-indexed line 145 is 0-indexed 144
console.log('L145:', JSON.stringify(lines[144].trim()));
console.log('L152:', JSON.stringify(lines[151].trim()));
