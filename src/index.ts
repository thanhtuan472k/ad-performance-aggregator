import { mkdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { performance } from 'node:perf_hooks';
import { resourceUsage } from 'node:process';
import { aggregateRecord } from './aggregator.js';
import type { CampaignStats } from './aggregator.js';
import { readCsv, writeCsv } from './csv.js';
import { outputRow, rankCampaigns } from './ranking.js';

const usage = 'Usage: node dist/src/index.js --input <file.csv> --output <directory>';

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { input: { type: 'string', short: 'i' }, output: { type: 'string', short: 'o' }, help: { type: 'boolean', short: 'h' } }, strict: true });
  if (values.help) { console.log(usage); return; }
  if (!values.input || !values.output) throw new Error(usage);
  const start = performance.now();
  const input = resolve(values.input);
  const output = resolve(values.output);
  const ctrPath = join(output, 'top10_ctr.csv');
  const cpaPath = join(output, 'top10_cpa.csv');
  if (input === ctrPath || input === cpaPath) throw new Error('Input cannot be an output file');
  const info = await stat(input);
  if (!info.isFile()) throw new Error('Input must be a regular file');
  const campaigns = new Map<string, CampaignStats>();
  let rows = 0;
  await readCsv(input, fields => { aggregateRecord(campaigns, fields); rows++; });
  const ranked = rankCampaigns(campaigns);
  await mkdir(output, { recursive: true });
  await writeCsv(ctrPath, ranked.ctr.map(outputRow));
  await writeCsv(cpaPath, ranked.cpa.map(outputRow));
  const seconds = (performance.now() - start) / 1000;
  console.log(JSON.stringify({ inputBytes: info.size, rows, campaigns: campaigns.size, seconds: Number(seconds.toFixed(3)), throughputMiBPerSecond: Number((info.size / 1048576 / seconds).toFixed(2)), peakRssMiB: Number((resourceUsage().maxRSS / 1024).toFixed(2)), output }, null, 2));
}

main().catch((error: unknown) => {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
