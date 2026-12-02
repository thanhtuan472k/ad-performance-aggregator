# Ad Performance Aggregator

A TypeScript CLI for the [Flinters Vietnam Software Engineer Challenge (FV-SEC001)](https://github.com/flinters-vietnam/recruitment/tree/main/fv-sec-001-software-engineer-challenge). It processes advertising CSV records in one pass and writes the ten campaigns with the highest click-through rate (CTR) and lowest cost per acquisition (CPA).

## Quick start

Requirements: Node.js 22.16+ and npm. From the repository root:

```bash
npm ci
npm run build
npm test
```

Download `ad_data.csv.zip` from the official challenge repository, extract it, and place `ad_data.csv` in the local `data/` directory. The input dataset is intentionally excluded from Git.

```bash
node dist/src/index.js --input data/ad_data.csv --output results/
```

Alternatively: `npm start -- --input data/ad_data.csv --output results/`.

The CLI creates the output directory if needed, writes both CSV reports, and prints JSON processing statistics to stdout. Errors are reported on stderr with a non-zero exit status. Use `--help` for CLI usage.

### Try the small example first

```bash
node dist/src/index.js --input testdata/sample.csv --output /tmp/ad-sample-results
```

Expected sample outputs are in `testdata/expected/`. These are not the official dataset outputs.

## Input and output

Input header: `campaign_id,date,impressions,clicks,spend,conversions`.

Both output files (`top10_ctr.csv` and `top10_cpa.csv`) have this header:

```csv
campaign_id,total_impressions,total_clicks,total_spend,total_conversions,CTR,CPA
```

- CTR = total clicks / total impressions; highest first, formatted to four decimal places.
- CPA = total spend / total conversions; lowest first, formatted to two decimal places.
- Total spend uses two decimal places. Ranking uses exact ratios before rounding.
- Zero conversions produce an empty CPA field and exclude the campaign from the CPA ranking. Zero impressions are handled analogously for CTR (an engineering assumption).
- Equal ratios are ordered by campaign ID using JavaScript string ordering. If fewer than ten campaigns qualify, all qualifying campaigns are returned.

## Design and implementation

```mermaid
flowchart TD
    A[CSV input] --> B[Bounded chunk reader and CSV parser]
    B --> C[Validation and Map aggregation]
    C --> D[Exact ratios and deterministic ranking]
    D --> E[top10_ctr.csv]
    D --> F[top10_cpa.csv]
```

A single streaming pass avoids loading the input file into memory. A Map stores only campaign-level totals. Integer counters are validated against the safe integer range; spend is accumulated using scaled BigInt values. Exact ratio comparisons avoid floating-point ranking errors. Rounding happens only when serializing the final reports. Full sorting is intentionally simpler than a heap for ordinary campaign cardinality.

Expected complexity: O(N + K log K) time and O(K + B) space, where N is the number of rows, K is the distinct campaign count, and B is bounded input buffering. This assumes normal bounded-width records and numeric values. For unusually high campaign cardinality, partitioned aggregation or external storage may be required.

## Libraries used

No third-party runtime dependencies. Node.js built-ins provide file streaming, CLI argument parsing, CSV output, timing and process resource metrics. CSV parsing is implemented locally, with a fast path for unquoted rows and support for quoted fields, escaped quotes and LF/CRLF records. TypeScript and Node.js type definitions are development dependencies. Tests use the native `node:test` runner.

## Validation and tests

```bash
npm run typecheck
npm test
```

Tests cover aggregation, exact decimals, ranking, ties, zero denominators, top-ten limits, malformed and empty records, chunk boundaries, quoted CSV, CLI arguments and exact sample reports. Malformed data fails fast instead of silently biasing analytics. The header must match the documented field order. Date validation checks the specified format, not calendar validity. See [architecture](docs/ARCHITECTURE.md) for additional assumptions and trade-offs.

## Performance

Measured in one run of the final implementation against the official dataset, using Node.js v22.22.0 on macOS 14.7.5 (Apple arm64):

| Metric | Observed result |
|---|---:|
| Input size | 1,043,304,870 bytes (995.0 MiB) |
| Records | 26,843,544 |
| Distinct campaigns | 50 |
| Processing time | 17.206 s |
| Peak RSS | 105.00 MiB |
| Throughput | 57.83 MiB/s |

The generated official reports are in `results/` and were independently checked using Python's standard CSV reader and `Decimal` arithmetic. See [benchmark methodology and validation](docs/BENCHMARK.md) for environment details, checksums, reproducibility and limitations.

The local parser is retained: the measured throughput and bounded memory meet the challenge, and its narrow CSV behavior is covered by integration tests. A maintained parser would reduce ownership of CSV edge cases, but adding a runtime dependency without an observed failure or measured bottleneck is not justified for this fixed schema. See the architecture notes for the exact supported scope.

## Repository layout

```text
src/                  CLI, CSV I/O, aggregation and ranking
tests/               Unit and integration tests
testdata/            Small sample and expected reports
scripts/             Reproducible synthetic dataset generator
docs/                Architecture and benchmark notes
results/             Verified official output reports
AGENTS.md            Coding-agent guidelines
PROMPTS.md           Verbatim AI prompts
```

## AI-assisted development

ChatGPT and Codex were used during development and review. Available prompts are recorded verbatim in [PROMPTS.md](PROMPTS.md). [AGENTS.md](AGENTS.md) defines development constraints; it is not prompt history.
