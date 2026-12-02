# Ad Performance Aggregator

A memory-efficient Node.js and TypeScript CLI built for the [Flinters Vietnam Software Engineer Challenge (FV-SEC001)](https://github.com/flinters-vietnam/recruitment/tree/main/fv-sec-001-software-engineer-challenge).

The application processes advertising data in a single pass, aggregates metrics by campaign, and generates two ranked CSV reports without loading the entire dataset into memory. [Run with Docker](#run-with-docker) to use the CLI without installing Node.js locally.

## Results at a glance

| Metric | Official dataset benchmark |
|---|---:|
| Input size | 1,043,304,870 bytes (995.0 MiB) |
| Records processed | 26,843,544 |
| Unique campaigns | 50 |
| Processing time | **17.206 s** |
| Peak RSS | **105.00 MiB** |
| Throughput | 57.83 MiB/s |
| External runtime dependencies | 0 |

Measured in a single run on macOS 14.7.5 (Apple arm64), using Node.js 22.22.0. Both reports were independently verified using a separate streaming calculation in Python. [Reproduce the benchmark](#reproduce-the-benchmark) · [Methodology and checksums](docs/BENCHMARK.md)

### Generated reports

| Report | Ranking |
|---|---|
| [top10_ctr.csv](results/top10_ctr.csv) | Highest click-through rate (CTR) |
| [top10_cpa.csv](results/top10_cpa.csv) | Lowest cost per acquisition (CPA) |

## Quick start

**Requirements:** Node.js 22.16 or later, npm, and a POSIX-compatible shell for the sample verification commands.

From the repository root:

```bash
npm ci
npm run build
```

Run the bundled sample and compare both reports with the expected results:

```bash
sample_output="$(mktemp -d)"
npm start -- --input testdata/sample.csv --output "$sample_output"
diff -r testdata/expected "$sample_output"
```

If `diff` produces no output and exits successfully, both reports match the expected files. The CLI prints processing statistics as JSON.

### Run the official dataset

Download `ad_data.csv.zip` from the [challenge repository](https://github.com/flinters-vietnam/recruitment/tree/main/fv-sec-001-software-engineer-challenge) and extract `ad_data.csv` into `data/` (ignored by Git).

```bash
npm start -- --input data/ad_data.csv --output results/
```

The CLI creates the output directory if necessary. This command overwrites the included reports on success; use another output directory to preserve them. Invalid input produces an error on stderr and a nonzero exit status.

### Reproduce the benchmark

After building the project and extracting the official dataset as shown above, run this command in Bash or Zsh from the repository root:

```bash
set -o pipefail
node dist/src/index.js \
  --input data/ad_data.csv \
  --output results/ \
  | tee docs/official-benchmark.json
```

The CLI prints elapsed seconds, peak resident memory (MiB), and throughput (MiB/s). `tee` displays the JSON and saves a copy to `docs/official-benchmark.json`. Use a different `--output` directory in either command if you want to keep the included reports intact.

On macOS, use `/usr/bin/time` for a separate process-level measurement:

```bash
/usr/bin/time -l node dist/src/index.js \
  --input data/ad_data.csv \
  --output results/
```

Read `real` for wall-clock seconds and `maximum resident set size` for peak RSS in bytes. The wall-clock measurement includes Node.js startup. Hardware, system load, and filesystem cache affect both timings. For a repeatable comparison, run the same command three times under comparable conditions and report the median of the same timing field.

## Run with Docker

Use Docker Desktop on macOS or Docker Engine with the Compose v2 plugin on Linux. Start Docker and run the commands from the repository root as a regular user.

### Build and try the sample

```bash
docker build -t ad-performance-aggregator:local .
mkdir -p docker-results/sample
docker run --rm --network none --user "$(id -u):$(id -g)" \
  --mount "type=bind,src=$PWD/testdata,dst=/input,readonly" \
  --mount "type=bind,src=$PWD/docker-results/sample,dst=/output" \
  ad-performance-aggregator:local --input /input/sample.csv --output /output
diff -r testdata/expected docker-results/sample
```

### Run the official dataset with Compose

Extract the official archive into `data/ad_data.csv` as shown in the quick start. Compose mounts `data/` read-only and writes reports to `docker-results/`.

```bash
mkdir -p docker-results
export ADS_UID="$(id -u)" ADS_GID="$(id -g)"
docker compose build
docker compose run --rm -T aggregator
```

To use a different host directory, set `ADS_INPUT_DIR` or `ADS_OUTPUT_DIR` to an existing directory. Arguments after `aggregator` replace the defaults. For example, `docker compose run --rm -T aggregator --help` prints usage. Docker uses the native architecture by default. The output mount must be writable by the selected user, and the input must be readable by that user.

### Reproduce the Docker benchmark

After building, run these commands in Bash or Zsh to save the CLI statistics separately from the native benchmark:

```bash
mkdir -p docker-results/benchmark
export ADS_UID="$(id -u)" ADS_GID="$(id -g)"
set -o pipefail
ADS_OUTPUT_DIR=./docker-results/benchmark docker compose run --rm -T aggregator \
  | tee docker-results/docker-benchmark.json
docker image inspect ad-performance-aggregator:local --format '{{.Os}}/{{.Architecture}} {{.Size}} bytes'
```

Run the Compose command three times under comparable conditions and report the median CLI time. The JSON reports peak RSS for the Node.js process. Docker Desktop's VM and bind mounts can affect timings, so compare Docker and native results as separate runs. [Docker benchmark results](docs/BENCHMARK.md#docker-benchmark)

The multi-stage build pins a multi-architecture Node.js Alpine image by digest. The runtime image contains Node.js and the compiled CLI, with no application dependencies or datasets. It defaults to a non-root user. The commands above use the host UID and GID so report files on Linux are writable by the reviewer.

## Solution design

```mermaid
flowchart LR
    A[Input CSV] --> B[Streaming parser]
    B --> C[Campaign totals: Map]
    C --> D[Exact metrics and ranking]
    D --> E[Top 10 CTR]
    D --> F[Top 10 CPA]
```

The pipeline reads records incrementally, validates each record, and retains only aggregated campaign totals. After the input is consumed, it calculates rankings and writes the two reports.

| Decision | Rationale |
|---|---|
| Single-pass streaming | Avoids loading the entire CSV into memory and minimizes file reads. |
| Hash Map aggregation | Keeps one set of totals per campaign instead of storing individual records. |
| Scaled `bigint` arithmetic | Preserves exact decimal spend totals and avoids floating-point accumulation errors. |
| Exact ratio comparison | Ranks campaigns before rounding, preserving ordering for close values. |
| Deterministic sorting | Resolves exact ties by campaign ID for reproducible reports. |
| Minimal dependencies | Uses Node.js built-ins and a local CSV parser; TypeScript and Node.js type definitions are build-time dependencies only. |

**Complexity:** O(N + K log K) time and O(K) retained aggregation state, plus streaming/parser buffers, where N is the number of records and K is the number of unique campaigns. Memory usage therefore depends on campaign cardinality and parser buffering, not simply input file size. Complexity assumes bounded numeric and record sizes.

See [architecture notes](docs/ARCHITECTURE.md) for parser behavior, design trade-offs, and limitations.

## Business rules

Metrics are computed from campaign totals, not averages of individual row ratios.

- **CTR:** total clicks / total impressions; ranked descending.
- **CPA:** total spend / total conversions; ranked ascending.
- Each report contains up to ten eligible campaigns. Exact ties are resolved by campaign ID.
- Spend and CPA are formatted to two decimal places; CTR to four decimal places. Ranking uses unrounded values.
- Campaigns with zero conversions are excluded from the CPA ranking and have a blank CPA in the CTR report.
- Zero impressions are handled analogously for CTR. This is an explicit assumption for a case left unspecified by the challenge.

## Testing and validation

```bash
npm run typecheck
npm test
```

The test command builds the project and runs the native Node.js test suite. Coverage includes campaign aggregation, ranking, zero denominators, malformed CSV, stream chunk boundaries, and end-to-end report generation.

The bundled sample provides reproducible expected outputs. The official reports were also checked against an independent Python streaming calculation, as described in the [benchmark notes](docs/BENCHMARK.md).

## Project structure

| Path | Responsibility |
|---|---|
| [`src/index.ts`](src/index.ts) | CLI arguments, orchestration, timing and memory reporting |
| [`src/csv.ts`](src/csv.ts) | Streaming CSV parsing, header validation and report writing |
| [`src/aggregator.ts`](src/aggregator.ts) | Row validation and campaign aggregation |
| [`src/ranking.ts`](src/ranking.ts) | Exact ratio comparison, top-ten selection and output formatting |
| [`tests/`](tests/) | Unit and CLI integration tests |
| [`testdata/`](testdata/) | Sample input and expected reports |
| [`results/`](results/) | Reports generated from the official dataset |

## AI-assisted development

ChatGPT and Codex were used during development. Available original prompts are recorded in [PROMPTS.md](PROMPTS.md). The project guidelines are documented in [AGENTS.md](AGENTS.md).

## Further reading

- [Architecture and technical trade-offs](docs/ARCHITECTURE.md)
- [Benchmark methodology and verification](docs/BENCHMARK.md)
