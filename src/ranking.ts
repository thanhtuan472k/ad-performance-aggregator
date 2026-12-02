import { pow10 } from './aggregator.js';
import type { CampaignStats } from './aggregator.js';

type Ratio = readonly [numerator: bigint, denominator: bigint];
function ctr(c: CampaignStats): Ratio | null {
  return c.impressions ? [BigInt(c.clicks), BigInt(c.impressions)] : null;
}
function cpa(c: CampaignStats): Ratio | null {
  return c.conversions ? [c.spend.units, pow10(c.spend.scale) * BigInt(c.conversions)] : null;
}
function compare(a: Ratio, b: Ratio): number {
  const left = a[0] * b[1];
  const right = b[0] * a[1];
  return left < right ? -1 : left > right ? 1 : 0;
}
function compareId(a: string, b: string): number { return a < b ? -1 : a > b ? 1 : 0; }

function top10(campaigns: Iterable<CampaignStats>, metric: (c: CampaignStats) => Ratio | null, direction: 1 | -1): CampaignStats[] {
  const eligible: { campaign: CampaignStats; ratio: Ratio }[] = [];
  for (const campaign of campaigns) {
    const ratio = metric(campaign);
    if (ratio) eligible.push({ campaign, ratio });
  }
  eligible.sort((a, b) => direction * compare(a.ratio, b.ratio) || compareId(a.campaign.campaignId, b.campaign.campaignId));
  return eligible.slice(0, 10).map(item => item.campaign);
}

export function rankCampaigns(campaigns: ReadonlyMap<string, CampaignStats>) {
  return { ctr: top10(campaigns.values(), ctr, -1), cpa: top10(campaigns.values(), cpa, 1) };
}

/** Exact non-negative half-up rounding, only when serializing output. */
function format(ratio: Ratio | null, digits: number): string {
  if (!ratio) return '';
  const [numerator, denominator] = ratio;
  const scaled = numerator * pow10(digits);
  const rounded = (scaled * 2n + denominator) / (denominator * 2n);
  const text = rounded.toString().padStart(digits + 1, '0');
  return `${text.slice(0, -digits)}.${text.slice(-digits)}`;
}

export function outputRow(c: CampaignStats): string[] {
  return [c.campaignId, String(c.impressions), String(c.clicks), format([c.spend.units, pow10(c.spend.scale)], 2), String(c.conversions), format(ctr(c), 4), format(cpa(c), 2)];
}
