# Official dataset benchmark

## Environment and method

- Dataset: official extracted `ad_data.csv`, 1,043,304,870 bytes (995.0 MiB)
- Dataset shape: 26,843,544 records and 50 distinct campaigns
- Runtime: Node.js v22.22.0
- Host: macOS 14.7.5, Apple arm64
- Command: `node dist/src/index.js --input data/ad_data.csv --output results`
- Measurement: one run of the final implementation on 2026-12-02; elapsed time uses `performance.now()`, and peak RSS uses `process.resourceUsage().maxRSS`

The run followed prior dataset scans and therefore may have benefited from the operating system's filesystem cache. Results will vary with hardware, storage, thermal state and cache state.

## Result

```json
{
  "inputBytes": 1043304870,
  "rows": 26843544,
  "campaigns": 50,
  "seconds": 17.206,
  "throughputMiBPerSecond": 57.83,
  "peakRssMiB": 105,
  "output": "results"
}
```

The input is streamed; only campaign aggregates and bounded parser buffers are retained. Peak RSS includes the Node.js runtime, not just application data.

## Independent output validation

The reports were independently recalculated in a separate streaming pass using Python's standard `csv` reader and `Decimal` arithmetic. That check compared:

- all aggregate totals in every output row;
- exact pre-rounding CTR and CPA rank order;
- half-up formatting of spend, CTR and CPA;
- exclusion rules and the exact ten campaign IDs in each report.

All comparisons passed. SHA-256 checksums:

```text
c8a50e2870b1bf0386818252a8c54a0bdc109469eb0c7ad791f749bd49cd3052  results/top10_ctr.csv
0bb724eb8ca9237e188e5eb46b5c63ddf24804c1a353668eaf94c81c86c9cedc  results/top10_cpa.csv
```

The official input and archive remain under the ignored `data/` directory and must not be committed.

## Docker benchmark

Measured on 2026-12-02 with Docker Engine 28.0.4 and Compose v2.34.0 on macOS 14.7.5 (Apple arm64). The Linux ARM64 VM reported 8 CPUs and about 3.83 GiB of RAM. The image used Node.js 22.23.5 on Alpine 3.24.

Three consecutive Compose runs read the same official 1,043,304,870-byte CSV through a read-only bind mount and wrote to separate, initially empty directories. Each processed 26,843,544 records across 50 campaigns. Both CSVs matched the checked-in reports byte for byte in every run.

| Run | CLI elapsed time | Node.js peak RSS | Throughput |
|---|---:|---:|---:|
| 1 | 24.452 s | 114.53 MiB | 40.69 MiB/s |
| 2 (median time) | **23.100 s** | 114.93 MiB | 43.07 MiB/s |
| 3 | 22.988 s | 115.02 MiB | 43.28 MiB/s |

The Linux ARM64 image was **163,760,128 bytes** (156.17 MiB) according to `docker image inspect`. This is Docker's reported image size. Elapsed time comes from the CLI and excludes container startup. Peak RSS measures the Node.js process. The runs used normal filesystem caching and do not measure the entire Docker VM's memory footprint.

The Linux AMD64 image was **168,256,251 bytes** (160.46 MiB). It reproduced the sample reports under emulation on Apple Silicon. The full dataset timings above apply to the native ARM64 image.

See [Reproduce the Docker benchmark](../README.md#reproduce-the-docker-benchmark) for the commands.
