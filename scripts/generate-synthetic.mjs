import { open, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const path = resolve(process.argv[2] ?? 'data/synthetic.csv');
const target = Number(process.argv[3] ?? 1024) * 1024 ** 2;
if (!Number.isSafeInteger(target) || target <= 0) throw new Error('Expected a positive size in MiB');
const header = 'campaign_id,date,impressions,clicks,spend,conversions\n';
const block = Buffer.from(Array.from({ length: 1000 }, (_, i) => `C${String(i).padStart(4, '0')},2025-01-01,${1000 + i},${i % 100},12.34,${i % 9}\n`).join(''));
const repeats = Math.floor((target - Buffer.byteLength(header)) / block.length);
if (repeats < 1) throw new Error('Target is too small');
await mkdir(dirname(path), { recursive: true });
const file = await open(path, 'w');
try {
  await file.writeFile(header);
  for (let i = 0; i < repeats; i++) await file.writeFile(block);
} finally { await file.close(); }
console.log(JSON.stringify({ path, bytes: Buffer.byteLength(header) + repeats * block.length, rows: repeats * 1000, campaigns: 1000 }));
