import fs from 'node:fs';

const assets = new URL('../public/assets/', import.meta.url);
const previous = fs.readFileSync(new URL('index-v11.css', assets), 'utf8');
const previousRow = '.service-row { grid-template-columns: 1fr; border-inline-start: 3px solid #d32f2f; }';
const currentRow = '.service-row { grid-template-columns: 1fr; }';
if (previous.split(previousRow).length !== 2) throw new Error('Expected one v11 service row rule');
fs.writeFileSync(new URL('index-v12.css', assets), previous.replace(previousRow, currentRow));
