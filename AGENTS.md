# Engineering Guidelines

## Project Context

This project is a submission for the Flinters Vietnam Software Engineer Challenge (FV-SEC001).

The objective is to build a correct, memory-efficient, and maintainable CLI application using TypeScript and Node.js.

## Engineering Principles

- Prioritize correctness, simplicity, and maintainability.
- Follow the KISS, DRY, and YAGNI principles.
- Prefer straightforward implementations over unnecessary abstractions.
- Keep files, folders, types, and dependencies minimal.
- Follow separation of concerns and single responsibility.
- Use meaningful and consistent naming.
- Avoid premature optimization.
- Do not introduce unnecessary frameworks or design patterns.

## TypeScript Standards

- Enable strict TypeScript configuration.
- Avoid `any` unless explicitly justified.
- Avoid redundant interfaces, types, and enums.
- Prefer explicit and readable business logic.
- Remove unused imports, variables, functions, and dependencies.

## Data Processing

- Never load the entire large CSV dataset into memory.
- Use streaming-based CSV processing.
- Prefer single-pass aggregation.
- Handle numerical precision carefully.
- Ensure deterministic and reproducible output.
- Follow the official challenge specifications.

## Testing

- Cover core business logic with automated tests.
- Include integration tests for the CLI workflow.
- Cover relevant edge cases and invalid inputs.
- Run tests, type checking, and build validation after meaningful changes.
- Never claim that tests pass without executing them.

## Performance

- Measure performance using the actual dataset.
- Record execution time and memory consumption.
- Do not fabricate benchmark results.
- Optimize only when supported by measurements.
- Document performance-related trade-offs.

## Documentation

- Write concise, professional English.
- Keep documentation consistent with the actual implementation.
- Clearly distinguish official requirements from assumptions.
- Document important technical decisions.
- Avoid duplicated documentation.

## AI-Assisted Development

- Preserve actual development prompts verbatim in PROMPTS.md.
- Identify whether each prompt was used with ChatGPT or Codex.
- Do not rewrite, polish, or fabricate historical prompts.

## Workflow

- Inspect existing files before making changes.
- Follow the approved architecture.
- Avoid unrelated modifications.
- Validate changes before reporting completion.
- Never commit credentials or the large input dataset.
- Do not automatically push code to GitHub without explicit approval.