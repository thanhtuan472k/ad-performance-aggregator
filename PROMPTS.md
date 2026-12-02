AI-Assisted Development — PROMPTS
Workflow overview
This document records the available original prompts submitted to ChatGPT during the Flinters Vietnam Software Engineer Challenge (FV-SEC001). The prompts are preserved in their original language and wording, including typos and formatting. The English headings and workflow notes are editorial context, not historical prompts.

The development conversation progressed from understanding the problem to evaluating implementation alternatives and requesting a complete solution. AI was used as a technical discussion partner and implementation assistant, rather than treating the first suggested approach as the only option.
Stage	Prompt references	Purpose
Requirements and planning	01–02	Understand the challenge and establish an implementation sequence.
Documentation and architecture	03	Consider reviewer-facing documentation and technical design before implementation.
AI workflow	04	Identify ChatGPT and Codex as the chosen tools.
Dependency evaluation	05	Clarify whether external libraries are appropriate for a CLI.
Technology trade-offs	06–07	Compare Go and Node.js for performance, memory usage, and implementation suitability.
Implementation	08	Select Node.js and TypeScript and request the implementation and supporting documentation.
Submission transparency	09	Improve how the AI-assisted workflow is communicated to the reviewer.


Technical decisions discussed
- Language selection: Go was considered as a performance-oriented alternative before Node.js and TypeScript were selected.
- Architecture: A small, modular CLI was preferred over unnecessary application frameworks and enterprise abstractions.
- Large-file processing: Single-pass streaming and per-campaign aggregation were discussed as alternatives to loading the entire CSV into memory.
- Correctness and performance: Automated testing, numerical precision, deterministic ranking, and measured benchmarking were identified as important validation steps.
- Documentation: README.md, AGENTS.md, architecture notes, and benchmark documentation were requested or discussed to make the solution easier to review and reproduce.
These notes summarize the discussion and proposed engineering approach. They do not constitute additional user prompts or claim that the candidate personally implemented or independently verified every AI-generated change. See the repository's tests and benchmark documentation for recorded execution results.
Original ChatGPT prompts
## Refined ChatGPT Prompts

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
