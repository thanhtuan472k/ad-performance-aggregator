export interface Decimal { units: bigint; scale: number }
export interface CampaignStats {
  campaignId: string;
  impressions: number;
  clicks: number;
  spend: Decimal;
  conversions: number;
}

const powers = Array.from({ length: 201 }, (_, i) => 10n ** BigInt(i));
export function pow10(n: number): bigint {
  const value = powers[n];
  if (value === undefined) throw new Error('Decimal scale exceeds supported range');
  return value;
}

export function parseSpend(value: string): Decimal {
  const match = /^(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(value);
  if (!match) throw new Error('Invalid non-negative spend');
  const fraction = match[2] ?? '';
  const exponent = Number(match[3] ?? '0');
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 100 || fraction.length > 100 || match[1]!.length > 100) {
    throw new Error('Spend exceeds supported decimal range');
  }
  let units = BigInt(match[1]! + fraction);
  let scale = fraction.length - exponent;
  if (scale < 0) { units *= pow10(-scale); scale = 0; }
  return { units, scale };
}

function addSpend(target: Decimal, value: Decimal): void {
  if (target.scale < value.scale) {
    target.units *= pow10(value.scale - target.scale);
    target.scale = value.scale;
  }
  target.units += target.scale === value.scale ? value.units : value.units * pow10(target.scale - value.scale);
}

function count(value: string, name: string): number {
  if (!/^\d+$/.test(value)) throw new Error(`Invalid ${name}`);
  const result = Number(value);
  if (!Number.isSafeInteger(result)) throw new Error(`${name} exceeds safe integer range`);
  return result;
}

function addCount(a: number, b: number): number {
  const result = a + b;
  if (!Number.isSafeInteger(result)) throw new Error('Campaign count exceeds safe integer range');
  return result;
}

export function aggregateRecord(campaigns: Map<string, CampaignStats>, fields: string[]): void {
  const [id, date, impressions, clicks, spend, conversions] = fields;
  if (!id || !id.trim()) throw new Error('Empty campaign ID');
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Invalid date format');
  const impressionCount = count(impressions!, 'impressions');
  const clickCount = count(clicks!, 'clicks');
  const cost = parseSpend(spend!);
  const conversionCount = count(conversions!, 'conversions');
  const current = campaigns.get(id);
  if (!current) {
    campaigns.set(id, { campaignId: id, impressions: impressionCount, clicks: clickCount, spend: cost, conversions: conversionCount });
    return;
  }
  current.impressions = addCount(current.impressions, impressionCount);
  current.clicks = addCount(current.clicks, clickCount);
  current.conversions = addCount(current.conversions, conversionCount);
  addSpend(current.spend, cost);
}
