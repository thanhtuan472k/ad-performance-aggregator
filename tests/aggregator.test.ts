import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aggregateRecord, parseSpend } from '../src/aggregator.js';
import type { CampaignStats } from '../src/aggregator.js';
import { outputRow, rankCampaigns } from '../src/ranking.js';

function add(map: Map<string, CampaignStats>, id: string, impressions: number, clicks: number, spend: string, conversions: number) {
  aggregateRecord(map, [id, '2025-01-01', String(impressions), String(clicks), spend, String(conversions)]);
}

test('aggregates repeated campaigns and computes ratios from totals', () => {
  const map = new Map<string, CampaignStats>();
  add(map, 'A', 100, 20, '0.1', 1);
  add(map, 'A', 900, 30, '0.20', 2);
  assert.deepEqual(outputRow(map.get('A')!), ['A', '1000', '50', '0.30', '3', '0.0500', '0.10']);
});
test('exact decimal parsing supports variable scale and exponent', () => {
  assert.deepEqual(parseSpend('1.25e-2'), { units: 125n, scale: 4 });
  assert.deepEqual(parseSpend('1.25e3'), { units: 1250n, scale: 0 });
  const map = new Map<string, CampaignStats>();
  add(map, 'A', 1, 1, '0.005', 1);
  assert.equal(outputRow(map.get('A')!)[3], '0.01');
});
test('rank by exact unrounded ratios, break ties by campaign ID', () => {
  const map = new Map<string, CampaignStats>();
  add(map, 'B', 100000, 1001, '1.0001', 1);
  add(map, 'A', 100000, 1000, '1.0002', 1);
  add(map, 'C', 200000, 2002, '2.0002', 2);
  assert.deepEqual(rankCampaigns(map).ctr.map(c => c.campaignId), ['B', 'C', 'A']);
  assert.deepEqual(rankCampaigns(map).cpa.map(c => c.campaignId), ['B', 'C', 'A']);
});
test('zero denominators are blank and excluded only from relevant ranking', () => {
  const map = new Map<string, CampaignStats>();
  add(map, 'A', 10, 1, '1', 0);
  add(map, 'B', 0, 0, '1', 1);
  assert.deepEqual(rankCampaigns(map).ctr.map(c => c.campaignId), ['A']);
  assert.deepEqual(rankCampaigns(map).cpa.map(c => c.campaignId), ['B']);
  assert.equal(outputRow(map.get('A')!)[6], '');
  assert.equal(outputRow(map.get('B')!)[5], '');
});
test('returns at most 10 campaigns', () => {
  const map = new Map<string, CampaignStats>();
  for (let i = 1; i <= 12; i++) add(map, `C${i}`, 100, i, String(i), 1);
  assert.equal(rankCampaigns(map).ctr.length, 10);
  assert.equal(rankCampaigns(map).ctr[0]?.campaignId, 'C12');
  assert.equal(rankCampaigns(map).cpa[0]?.campaignId, 'C1');
});
test('rejects negative, malformed, and unsafe numeric values', () => {
  const map = new Map<string, CampaignStats>();
  assert.throws(() => add(map, 'A', -1, 0, '1', 0), /Invalid impressions/);
  assert.throws(() => add(map, 'A', 1, 0, 'NaN', 0), /Invalid non-negative spend/);
  assert.throws(() => add(map, 'A', Number.MAX_SAFE_INTEGER + 1, 0, '1', 0), /safe integer/);
  add(map, 'B', Number.MAX_SAFE_INTEGER, 0, '1', 0);
  assert.throws(() => add(map, 'B', 1, 0, '1', 0), /safe integer/);
});
