# AI-assisted development

This log contains the original prompts available for FV-SEC001. The headings are English summaries for reviewers. Each prompt block preserves the original language, wording, and formatting.

| Stage | Prompts | Focus |
|---|---|---|
| Exploration | ChatGPT 01–05 | Understand the challenge, plan the work, and consider documentation and dependencies |
| Stack and implementation | ChatGPT 06–08 | Consider Go and Node.js, then request the TypeScript CLI and its documentation |
| Verification and handoff | Codex 01–06 | Review the code, benchmark the official dataset, verify the reports, and package the CLI for reviewers |

For measured results and output verification, see the [benchmark notes](docs/BENCHMARK.md).

## Original ChatGPT prompts

### ChatGPT — 01 · Challenge requirements

```text
Đây là guide option 1 của hộ nè, hãy phân tích nó cho tôi
```

### ChatGPT — 02 · Next steps

```text
vậy giờ tôi làm gì trước
```

### ChatGPT — 03 · Architecture and documentation

```text
Có cần tài liệu, architecture hay ghi file readme như nào ko nhỉ
```

### ChatGPT — 04 · AI tools

```text
Tôi dùng chatgpt và codex cho project exam này
```

### ChatGPT — 05 · CLI dependencies

```text
bài này là CLI thì tôi có được dùng thư viện ko nhỉ
```

### ChatGPT — 06 · Go performance

```text
nếu tôi viết bằng golang với project này thì có tối ưu hiệu năng hơn ko nhỉ
```

### ChatGPT — 07 · Keeping Node.js

```text
vậy nếu vẫn tiếp tục nodejs thì sao
```

### ChatGPT — 08 · Implementation and documentation

```text
Tôi chọn nodejs và typescript, hãy làm từ A to z cho tôi về project này, viết file README.md cho reviewer, AGENTS.md, **`PROMPTS.md`, coding implement&#x20;**

## 🤖 AI Coding Assistants

**We encourage you to use AI coding assistants** such as GitHub Copilot, Claude (Cursor AI, Cline), ChatGPT, or any other AI tools you prefer!

### **If you use AI coding assistants:**

Please include a **`PROMPTS.md`** file in the root of your repository. This helps us understand:

- How you break down problems
- Your communication with AI tools
- Your problem-solving approach

**Requirements for `PROMPTS.md`:**

- Must be a file named exactly `PROMPTS.md` (no other format accepted)
- Paste your prompts **as-is** — raw, unedited, exactly as you typed them
- Do **not** clean up, polish, or rewrite your prompts before submitting

This is **not mandatory** but **highly valued** as it demonstrates your ability to effectively leverage modern development tools.
```

## Original Codex prompts

### Codex — 01 · Submission review and verification

```text
Act as a Senior Software Engineer reviewing an existing technical coding challenge submission.



Project: Flinters Vietnam Software Engineer Challenge (FV-SEC001).



Official requirements:\
[https://github.com/flinters-vietnam/recruitment/tree/main/fv-sec-001-software-engineer-challenge](https://github.com/flinters-vietnam/recruitment/tree/main/fv-sec-001-software-engineer-challenge)



The project is implemented using Node.js and TypeScript.



Read AGENTS.md, README.md, PROMPTS.md, the architecture documentation, and the entire source code before making changes.

## Review objectives

1. Verify the implementation against every official challenge requirement.
2. Inspect the actual input dataset using memory-efficient techniques.
3. Review the streaming CSV parser for correctness, malformed input, chunk boundaries, quoting, and memory behavior.
4. Verify campaign aggregation, CTR, CPA, numerical precision, rounding, and ranking.
5. Identify potential bugs, redundant code, unnecessary abstractions, and performance bottlenecks.
6. Evaluate whether the custom CSV parser should be retained or replaced with a maintained streaming parser based on correctness, maintainability, and measured performance.
7. Install the required development dependencies and generate package-lock.json.
8. Run strict TypeScript type checking, build validation, and all automated tests.
9. Run the application against the official 1 GB dataset.
10. Independently verify the generated top10_ctr.csv and top10_cpa.csv.
11. Measure processing time, peak RSS memory, and throughput.
12. Perform targeted optimization only if supported by benchmark results.
13. Update README.md and docs/BENCHMARK.md with actual results.
14. Preserve the existing original prompts and append this exact prompt verbatim to PROMPTS.md under a Codex section.

## Engineering constraints

- Prioritize correctness, simplicity, and maintainability.
- Do not rewrite the entire project unnecessarily.
- Do not introduce redundant files, dependencies, interfaces, or design patterns.
- Do not load the entire dataset into memory.
- Do not change official output filenames or column names.
- Do not fabricate benchmark measurements.
- Do not silently discard malformed records.
- Do not modify historical AI prompts.
- Do not commit the large input dataset.
- Do not automatically commit, push, or submit the project.

## Deliverables

Provide a concise review report containing:

- Requirements compliance.
- Identified issues and their severity.
- Changes implemented.
- Test results.
- Official dataset benchmark results.
- Output validation results.
- Remaining limitations and trade-offs.
- Final submission readiness.

Only make changes that provide measurable or clearly justified improvements.
```

### Codex — 02 · Reviewer documentation

```text
Update README.md and PROMPT.md to smart more please, for the first reviewer can easy to understand
```

### Codex — 03 · Setup, usage, and source structure

```text
Wrilte clean README file for reviewer easy understand, have how to setup and run this project, summary source code strucutre, and you can advise anything for better for me please
```

### Codex — 04 · Benchmark reproduction instructions

````text
### Reproduce the benchmark

After installing dependencies, building the project, and extracting the official dataset into `data/ad_data.csv` (see Quick start), run from the repository root:
```bash
node dist/src/index.js \
  --input data/ad_data.csv \
  --output results/ \
  | tee docs/official-benchmark.json

```

This runs the CLI directly, displays its JSON processing statistics (including execution time, peak RSS and throughput), and saves them to `docs/official-benchmark.json`. It regenerates the official reports; use a different output directory to preserve existing reports. Actual measurements depend on hardware, runtime and system load.



For an independent measurement on macOS, use:
```bash
/usr/bin/time -l node dist/src/index.js \
  --input data/ad_data.csv \
  --output results/

```

The `real` field reports wall-clock time, and `maximum resident set size` reports peak RSS in bytes on macOS. For repeated measurements, run the same command three times under comparable conditions and report the median execution time.





I want to ad benchmark into README file, try to update it and easy README file to reviewer understand
````

## Editorial prompt examples

The earlier version of this file included the following refined examples. Their use as submitted prompts is unverified.

<details>
<summary>Show the refined examples</summary>

### ChatGPT — 01: Requirement Analysis

```text
Act as a Senior Software Engineer and analyze the attached technical challenge guide.

Review the official challenge specification and identify functional requirements, non-functional requirements, technical constraints, deliverables, and evaluation criteria.

Identify potential edge cases, performance challenges, and ambiguous requirements.

Clearly distinguish official requirements from engineering assumptions before proposing a solution.
```

### ChatGPT — 02: Development Planning

```text
Based on the challenge requirements, propose an incremental development roadmap from project initialization to final submission.

Break down the work into requirement analysis, architecture design, implementation, automated testing, performance benchmarking, code review, and documentation.

Prioritize tasks based on technical dependencies, implementation risks, and the submission deadline.

Define clear acceptance criteria for each development phase.
```

### ChatGPT — 03: Architecture and Documentation

```text
Recommend an appropriate software architecture and documentation strategy for this CLI application.

Design a minimal and maintainable project structure with clear module responsibilities and separation of concerns.

Identify the essential documentation required for technical reviewers, including setup instructions, architecture, algorithm complexity, technical decisions, performance benchmarks, and known limitations.

Avoid unnecessary enterprise architecture, excessive abstraction, and duplicated documentation.

Provide recommendations that balance engineering quality with the limited scope of the challenge.
```

### ChatGPT — 04: AI-Assisted Development Workflow

```text
I will use ChatGPT and OpenAI Codex as complementary AI assistants throughout this project.

Design an effective AI-assisted engineering workflow where ChatGPT supports requirement analysis, architecture design, technical evaluation, and code review, while Codex handles implementation, testing, debugging, and performance profiling.

Define engineering guidelines in AGENTS.md to ensure consistent code quality, minimal dependencies, maintainability, and reliable validation.

Establish a transparent process for documenting actual AI prompts and verifying AI-generated code before submission.
```

### ChatGPT — 05: Dependency Evaluation

```text
Evaluate whether third-party libraries are appropriate for this CLI coding challenge.

Compare native Node.js capabilities against external libraries for CSV parsing, command-line argument processing, numerical precision, automated testing, and performance measurement.

Recommend a minimal dependency strategy that balances reliability, performance, maintainability, and implementation complexity.

Identify which components should leverage established libraries and which core business logic should be implemented directly to demonstrate software engineering capabilities.
```

### ChatGPT — 06: Golang Performance Evaluation

```text
Evaluate Golang as an alternative implementation language for processing approximately 1 GB of advertising CSV data.

Analyze its potential advantages in execution performance, memory efficiency, garbage collection, buffered file I/O, CSV parsing, concurrency, and deployment.

Compare sequential processing against concurrent processing using goroutines.

Identify practical optimization opportunities and their associated complexity.

Avoid unsupported performance claims and distinguish theoretical advantages from results that require benchmarking.
```

### ChatGPT — 07: Node.js Performance Evaluation

```text
Evaluate whether Node.js and TypeScript can satisfy the performance and memory requirements of this challenge without switching to Golang.

Propose a memory-efficient single-pass processing architecture using Node.js Streams and Hash Map aggregation.

Analyze stream backpressure, CSV parsing overhead, object allocation, garbage collection, numerical precision, and ranking complexity.

Evaluate whether Worker Threads, Top-K heaps, or buffer tuning would provide meaningful improvements.

Recommend a benchmark-driven optimization strategy that prioritizes correctness and simplicity over premature optimization.
```

### ChatGPT — 08: Final Technology Selection and Implementation

```text
I have selected Node.js and TypeScript as the implementation stack for this challenge.

Develop a complete, submission-ready CLI application based on the official requirements and previously evaluated technical decisions.

Implementation requirements:

- Enable strict TypeScript type checking.
- Process large CSV files incrementally without loading the entire dataset into memory.
- Use single-pass campaign aggregation.
- Calculate CTR and CPA from aggregated totals.
- Preserve numerical precision and deterministic ranking.
- Handle invalid inputs and file system errors explicitly.
- Generate the required CSV output files.
- Minimize external dependencies and unnecessary abstractions.
- Implement meaningful automated unit and integration tests.

Documentation requirements:

- README.md for technical reviewers.
- AGENTS.md for AI coding guidelines.
- PROMPTS.md for transparent AI-assisted development.
- Architecture documentation covering algorithms, complexity, and technical trade-offs.
- Benchmark documentation containing reproducible measurements.

Run available tests, type checking, build validation, and performance benchmarks.

Clearly distinguish verified results from assumptions and outstanding validation tasks.

Do not fabricate benchmark results or claim that unexecuted tests have passed.
```

### ChatGPT — 09: AI Usage Transparency

```text
Review the AI-assisted development documentation from the perspective of a technical hiring manager.

Ensure that PROMPTS.md demonstrates a structured engineering workflow covering requirement analysis, technical evaluation, architecture design, implementation, testing, and performance optimization.

Clearly distinguish actual AI interactions from proposed future prompts.

Preserve historical prompts verbatim and avoid fabricating development activities or validation results.

Highlight how AI-assisted recommendations are evaluated against technical requirements, engineering trade-offs, and independently verified results.
```

</details>

## Codex — 05 · Independent submission review

```text
Act as an independent Principal Software Engineer reviewing a technical hiring challenge submission.



Do not assume that the existing implementation is correct simply because all current tests pass.



Review the official challenge requirements, source code, tests, documentation, and benchmark results.



Focus on:

- Functional correctness and requirements compliance.
- Hidden edge cases and incorrect assumptions.
- CSV parser correctness and stream chunk boundaries.
- Backpressure and memory management.
- Numerical precision and integer overflow risks.
- Deterministic CTR and CPA ranking.
- Error propagation and resource cleanup.
- Test quality and missing behavioral coverage.
- Scalability limitations.
- Unnecessary complexity and redundant code.
- Benchmark accuracy and reproducibility.
- Security and dependency risks.

Classify findings as Critical, High, Medium, or Low.



For each finding, provide:

1. File and line reference.
2. Supporting evidence.
3. Technical impact.
4. Recommended correction.
5. Suggested regression test.

Distinguish confirmed defects from theoretical concerns.



Do not modify the source code during this review.



Provide a prioritized review report and identify any submission blockers.



Append this exact prompt verbatim to PROMPTS.md.
```

## Codex — 06 · Docker containerization

```text
Act as a Senior Software Engineer with expertise in Docker, Node.js, and reproducible build environments.



Containerize the existing Ad Performance Aggregator CLI without modifying its core business logic.

## Objectives

- Provide a consistent and reproducible execution environment.
- Allow reviewers to run the application without installing Node.js locally.
- Keep the Docker image lightweight, secure, and maintainable.
- Simplify execution and performance benchmarking.

## Implementation requirements

### Dockerfile

- Inspect the existing package.json, package-lock.json, tsconfig.json, build scripts, and compiled output structure before implementation.
- Use a multi-stage Docker build.
- Pin a compatible Node.js base image version.
- Install dependencies using npm ci.
- Compile TypeScript during the build stage.
- Exclude development dependencies from the runtime image.
- Run the application as a non-root user.
- Configure ENTRYPOINT and CMD to support CLI argument overrides.
- Ensure compatibility with Apple Silicon and Linux environments.

### Docker Compose

- Create a minimal compose.yaml.
- Configure a single CLI service.
- Mount the input dataset directory as read-only.
- Mount the output directory as writable.
- Support custom CLI arguments.
- Ensure the container exits after processing.
- Do not introduce unnecessary services, networks, ports, or restart policies.

### Docker Ignore

- Exclude the large input dataset.
- Exclude generated output files and development artifacts.
- Exclude Git metadata, credentials, and unnecessary files.
- Minimize the Docker build context.

### Validation

- Build the Docker image.
- Run the CLI against the bundled sample dataset.
- Compare generated reports with the expected sample reports.
- Run the official dataset if available.
- Verify file permissions, argument handling, exit codes, and output generation.
- Measure the final Docker image size.
- Record Docker benchmark results separately from native execution benchmarks.

### Documentation

Update README.md with concise instructions for:

- Docker prerequisites.
- Building the image.
- Running with Docker.
- Running with Docker Compose.
- Running the official dataset.
- Reproducing Docker benchmark results.

Explain the containerization decisions and relevant trade-offs without duplicating existing architecture documentation.

## Engineering constraints

- Follow AGENTS.md.
- Keep the solution minimalist.
- Do not modify working business logic unnecessarily.
- Do not introduce additional runtime dependencies.
- Do not include the 1 GB dataset in the Docker image.
- Do not claim Docker validation has passed unless the commands were actually executed.
- Do not fabricate image sizes or benchmark results.
- Do not automatically commit or push changes.

Append this exact prompt verbatim to PROMPTS.md.



Provide a summary of changes, validation results, Docker image size, and any remaining limitations.
```
