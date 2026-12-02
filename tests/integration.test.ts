import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { INPUT_HEADER, OUTPUT_HEADER, readCsv } from '../src/csv.js';

const cli = resolve('dist/src/index.js');
const header = INPUT_HEADER.join(',');
const run = (input: string, output: string) => spawnSync(process.execPath, [cli, '--input', input, '--output', output], { encoding: 'utf8' });

test('CLI generates exact reference sample outputs', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'ads-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const result = run(resolve('testdata/sample.csv'), dir);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).rows, 5);
  assert.equal(await readFile(join(dir, 'top10_ctr.csv'), 'utf8'), `${OUTPUT_HEADER}\nCMP001,26000,640,93.70,27,0.0246,3.47\nCMP002,16500,270,59.00,9,0.0164,6.56\nCMP003,5000,60,15.00,3,0.0120,5.00\n`);
  assert.equal(await readFile(join(dir, 'top10_cpa.csv'), 'utf8'), `${OUTPUT_HEADER}\nCMP001,26000,640,93.70,27,0.0246,3.47\nCMP003,5000,60,15.00,3,0.0120,5.00\nCMP002,16500,270,59.00,9,0.0164,6.56\n`);
});
test('quoted CSV fields, escaped quotes, CRLF, multiline and chunk boundaries', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'ads-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const input = join(dir, 'input.csv');
  const long = 'x'.repeat(270000);
  await writeFile(input, `\uFEFF${header}\r\n"a,""b\r\nline",2025-01-01,100,1,0.1,1\r\n${long},2025-01-01,1,1,1,1`);
  const records: string[][] = [];
  await readCsv(input, fields => records.push(fields));
  assert.equal(records[0]?.[0], 'a,"b\r\nline');
  assert.equal(records[1]?.[0], long);
  const result = run(input, dir);
  assert.equal(result.status, 0, result.stderr);
  assert.match(await readFile(join(dir, 'top10_ctr.csv'), 'utf8'), /"a,""b\r\nline"/);
});
test('header-only input produces headers with no rows', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'ads-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const input = join(dir, 'input.csv');
  await writeFile(input, header);
  assert.equal(run(input, dir).status, 0);
  assert.equal(await readFile(join(dir, 'top10_ctr.csv'), 'utf8'), OUTPUT_HEADER + '\n');
  assert.equal(await readFile(join(dir, 'top10_cpa.csv'), 'utf8'), OUTPUT_HEADER + '\n');
});
test('missing files and malformed records fail with non-zero status and no new reports', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'ads-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const input = join(dir, 'input.csv');
  assert.notEqual(run(input, dir).status, 0);
  for (const bad of ['', 'wrong,header', `${header}\n\nA,2025-01-01,1,1,1,1`, `${header}\nA,2025-01-01,1`, `${header}\nA,2025-01-01,1,1,broken,1`, `${header}\n"unfinished`, `${header}\n"a"x,2025-01-01,1,1,1,1`]) {
    await writeFile(input, bad);
    const result = run(input, dir);
    assert.notEqual(result.status, 0, bad);
    assert.match(result.stderr, /Error:/);
    assert.deepEqual(await readdir(dir), ['input.csv']);
  }
});
test('CLI rejects missing and unknown arguments', () => {
  for (const args of [[], ['--unknown']]) assert.notEqual(spawnSync(process.execPath, [cli, ...args]).status, 0);
  assert.equal(spawnSync(process.execPath, [cli, '--help']).status, 0);
});
