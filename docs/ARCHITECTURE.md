# Architecture

## Processing flow

The CLI validates its arguments and input file, then makes one streaming pass through the CSV. Each accepted record updates a `Map` keyed by `campaign_id`. After input completes, the application ranks the campaign aggregates and writes the two required reports.

Responsibilities are kept separate:

- `src/csv.ts`: bounded UTF-8 input, CSV parsing, header validation and CSV output.
- `src/aggregator.ts`: field validation and exact campaign totals.
- `src/ranking.ts`: exact ratio comparison, deterministic ordering and formatting.
- `src/index.ts`: CLI orchestration, paths, timing and resource statistics.

For N records and K campaigns, time complexity is O(N + K log K) and memory is O(K + B), where B is the bounded stream/record buffer. The parser uses 256 KiB stream chunks and rejects records over 1 MiB. The official dataset has only 50 campaign keys, so a full sort is clearer than maintaining two heaps.

## Correctness decisions

Counts are non-negative safe integers. Spend is parsed as a non-negative decimal and accumulated as a scaled `bigint`; no binary floating-point arithmetic is used for money. CTR and CPA are compared by exact cross multiplication, then rounded half-up only during output (`CTR` to four decimal places and monetary values to two). Campaign ID provides a deterministic tie-break.

CPA is blank and excluded from CPA ranking when conversions are zero, as allowed by the specification. The specification does not define zero impressions; the analogous engineering assumption is to leave CTR blank and exclude that campaign from CTR ranking. Date validation enforces the required `YYYY-MM-DD` shape but does not add an undocumented calendar-range rule.

Malformed headers, records, quoting, numbers and empty physical records fail with a line-numbered error. Processing completes before either report is written, so malformed input cannot create new partial reports.

## CSV parser decision

The local parser is intentionally narrow: UTF-8, comma delimiter, the exact six-column header, LF or CRLF records, quoted fields, escaped quotes and embedded LF/CRLF. It preserves quoted line endings, handles stream chunk boundaries, applies backpressure through async iteration and caps record length. The official dataset scan found no quoted rows and exactly six fields on all 26,843,544 records.

A maintained streaming package would offer broader dialect support and reduce long-term parser ownership. It would also add a runtime dependency and features outside this challenge's fixed schema. The final implementation processed the official 995.0 MiB input at 57.83 MiB/s with 105.00 MiB peak RSS, and targeted malformed/quoted/chunk-boundary tests pass. With no observed correctness gap in the supported scope or performance bottleneck, retaining the small parser is the simpler choice. Reconsider this decision if the accepted input contract expands beyond the documented dialect.

## Limitations

- Campaign aggregates remain in memory, so memory grows with distinct campaign count rather than file size.
- Integer totals fail once they exceed JavaScript's safe integer range instead of losing precision silently.
- Decimal input is limited to 100 digits of coefficient/fraction and exponent magnitude 100.
- Reports are ordinary file writes, not atomic replacements; a filesystem failure during output may leave one newly written report.
