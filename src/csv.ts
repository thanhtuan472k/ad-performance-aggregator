import { createReadStream } from 'node:fs';
import { writeFile } from 'node:fs/promises';

export const INPUT_HEADER = ['campaign_id', 'date', 'impressions', 'clicks', 'spend', 'conversions'] as const;
export const OUTPUT_HEADER = 'campaign_id,total_impressions,total_clicks,total_spend,total_conversions,CTR,CPA';
const MAX_RECORD_LENGTH = 1024 * 1024;

/** Returns null for an unfinished quoted field; rejects malformed quoting. */
function parseRecord(text: string): string[] | null {
  if (!text.includes('"')) return text.split(',');
  const fields: string[] = [];
  let field = '';
  let state: 'start' | 'plain' | 'quoted' | 'closed' = 'start';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (state === 'quoted') {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else state = 'closed';
      } else field += ch;
    } else if (ch === ',') {
      fields.push(field);
      field = '';
      state = 'start';
    } else if (ch === '"' && state === 'start') {
      state = 'quoted';
    } else {
      if (ch === '"' || state === 'closed') throw new Error('Invalid CSV quoting');
      field += ch;
      state = 'plain';
    }
  }
  if (state === 'quoted') return null;
  fields.push(field);
  return fields;
}

/** Chunked UTF-8 decoding; backpressure is provided by stream iteration. */
export async function readCsv(path: string, consume: (fields: string[], line: number) => void): Promise<void> {
  let pending = '';
  let record = '';
  let line = 0;
  let recordLine = 1;
  let hasHeader = false;
  let continuing = false;

  function accept(raw: string, recordSeparator: string): void {
    line++;
    if (!continuing) recordLine = line;
    record += line === 1 ? raw.replace(/^\uFEFF/, '') : raw;
    if (record.length > MAX_RECORD_LENGTH) throw new Error(`Line ${recordLine}: CSV record too large`);
    try {
      if (!continuing && record === '') throw new Error('Empty CSV record');
      const fields = parseRecord(record);
      if (!fields) {
        record += recordSeparator;
        continuing = true;
        return;
      }
      continuing = false;
      record = '';
      if (!hasHeader) {
        fields[0] = fields[0]?.replace(/^\uFEFF/, '') ?? '';
        if (fields.length !== INPUT_HEADER.length || INPUT_HEADER.some((name, i) => fields[i] !== name)) {
          throw new Error(`Expected header: ${INPUT_HEADER.join(',')}`);
        }
        hasHeader = true;
      } else {
        if (fields.length !== INPUT_HEADER.length) throw new Error('Expected exactly six fields');
        consume(fields, recordLine);
      }
    } catch (error) {
      throw new Error(`Line ${recordLine}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const stream = createReadStream(path, { encoding: 'utf8', highWaterMark: 256 * 1024 });
  for await (const chunk of stream) {
    const text = pending + String(chunk);
    let start = 0;
    let end: number;
    while ((end = text.indexOf('\n', start)) !== -1) {
      const raw = text.slice(start, end);
      const crlf = raw.endsWith('\r');
      accept(crlf ? raw.slice(0, -1) : raw, crlf ? '\r\n' : '\n');
      start = end + 1;
    }
    pending = text.slice(start);
    if (pending.length + record.length > MAX_RECORD_LENGTH) throw new Error(`Line ${recordLine}: CSV record too large`);
  }
  if (pending.length) accept(pending.endsWith('\r') ? pending.slice(0, -1) : pending, '');
  if (continuing) throw new Error(`Line ${recordLine}: Unclosed quoted field`);
  if (!hasHeader) throw new Error('CSV header is missing');
}

export function escapeCsv(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export async function writeCsv(path: string, rows: readonly string[][]): Promise<void> {
  const text = [OUTPUT_HEADER, ...rows.map(row => row.map(escapeCsv).join(','))].join('\n') + '\n';
  await writeFile(path, text, 'utf8');
}
