# agentic-workflow-guard

[![npm version](https://img.shields.io/npm/v/@jin0/agentic-workflow-guard.svg)](https://www.npmjs.com/package/@jin0/agentic-workflow-guard)
[![GitHub Marketplace](https://img.shields.io/badge/Marketplace-Agentic%20Workflow%20Guard-2ea44f?logo=github)](https://github.com/marketplace/actions/agentic-workflow-guard)
[![CI](https://github.com/jinyounghub/agentic-workflow-guard/actions/workflows/ci.yml/badge.svg)](https://github.com/jinyounghub/agentic-workflow-guard/actions/workflows/ci.yml)
[![GitHub release](https://img.shields.io/github/v/release/jinyounghub/agentic-workflow-guard)](https://github.com/jinyounghub/agentic-workflow-guard/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Review AI-powered GitHub Actions workflows locally or in CI. Agentic Workflow
Guard reads YAML without running the workflows, calling a model or requiring
an API key.

## Try it locally

From a repository you maintain, run the latest published CLI with Node.js 20+:

```bash
npx @jin0/agentic-workflow-guard scan .github/workflows --fail-on never
```

This prints a Markdown report without editing your workflows. On Windows use
`npx.cmd` if PowerShell blocks `npx.ps1`. Check the npm badge above for the
published CLI version. The report below shows the v0.3 Action.

No AI workflows yet? [Open the synthetic demo report](https://github.com/jinyounghub/agentic-workflow-guard-demo/blob/main/expected-report.md).
The three demo workflows produce **5 items to review** and **3 inventory entries**.

[![Report showing three scanned workflows, five items to review and three inventory entries](https://raw.githubusercontent.com/jinyounghub/agentic-workflow-guard/main/docs/assets/demo-report.png)](https://github.com/jinyounghub/agentic-workflow-guard-demo/blob/main/expected-report.md)

## Run in GitHub Actions

Add `.github/workflows/agentic-workflow-guard.yml` to a repository:

```yaml
name: Agentic Workflow Guard

on:
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  awi-guard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - name: Scan AI workflows
        uses: jinyounghub/agentic-workflow-guard@v0
        with:
          paths: .github/workflows
          fail-on: never
```

Every run writes a full Markdown report to the GitHub Job Summary, even when the
saved report format is JSON or SARIF. Start with `fail-on: never`, review the
findings, and raise the threshold only when the result is understood.

[View the latest synthetic demo runs](https://github.com/jinyounghub/agentic-workflow-guard-demo/actions/workflows/agentic-workflow-guard.yml)
or [open the GitHub Marketplace listing](https://github.com/marketplace/actions/agentic-workflow-guard).

## Read the report

- **Items to review** lists active findings other than inventory. With a baseline, only unmatched active items are marked new.
- **AI action inventory** records AI usage (`R001`). These entries still count toward active totals and severity thresholds, including `fail-on: low`.
- **Baselined and suppressed** lists accepted entries separately. These do not fail severity checks.
- **No files scanned** means no files matched or all were excluded. To fail in that case, set `require-files: true` on the Action or use `--require-files` with the v0.3+ CLI.

Select a rule ID for its documentation. For an example rollout, see the
[adoption guide](https://github.com/jinyounghub/agentic-workflow-guard/blob/main/docs/adoption.md).

## Why this exists

AI coding agents are moving into CI for issue triage, PR review, code changes, release notes, and repository automation. That creates a new workflow-level attack path:

1. A user-controlled issue, PR body, comment, branch name, or commit message is passed into an AI prompt.
2. The AI step runs with a privileged GitHub token or sensitive secrets.
3. Agent-derived output is consumed by a later `run:` step, GitHub CLI command, release command, package publish, or cloud CLI.

This project detects those paths with deterministic static analysis. It does not require an API key and does not send workflow contents to a model.

## Install

```bash
npm install --save-dev @jin0/agentic-workflow-guard
```

For local development in this repository:

```bash
npm install
npm run build
npm test
```

On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`.

## CLI usage

```bash
npx @jin0/agentic-workflow-guard scan
npx @jin0/agentic-workflow-guard scan .github/workflows
npx agentic-workflow-guard scan .github/workflows
npx awi-guard scan .github/workflows
npx @jin0/agentic-workflow-guard scan --format markdown
npx @jin0/agentic-workflow-guard scan --format json
npx @jin0/agentic-workflow-guard scan --format sarif --output awi-guard.sarif
npx @jin0/agentic-workflow-guard scan --config awi-guard.config.yml
npx @jin0/agentic-workflow-guard scan --baseline awi-guard.baseline.json
npx @jin0/agentic-workflow-guard scan --write-baseline awi-guard.baseline.json
npx @jin0/agentic-workflow-guard scan --fail-on high
```

Supported options:

| Option | Values | Default |
| --- | --- | --- |
| `--path` or positional path | file, directory, or glob | `.github/workflows` |
| `--format` | `markdown`, `json`, `sarif` | `markdown` |
| `--output` | file path | stdout |
| `--fail-on` | `low`, `medium`, `high`, `critical`, `never` | `high` |
| `--require-files` | exit 2 when no files remain, even in advisory mode (v0.3+) | off |
| `--config` | config file path | none |
| `--baseline` | baseline JSON path | none |
| `--write-baseline` | baseline JSON path | none |
| `--no-color` | reserved | false |
| `--verbose` | true or false | false |

## Save and reuse the report

The Action uses Node 24. Its default report path follows the format:
`awi-guard.sarif` (default), `awi-guard.json` or `awi-guard.md`. Set `output`
explicitly to keep a custom path. A scan with no matching files or only excluded
files warns without failing by default. CLI warnings go to stderr.

Give the scan step an `id` to upload its report or use the severity counts in
later steps:

```yaml
      - name: Scan AI workflows
        id: awi-guard
        uses: jinyounghub/agentic-workflow-guard@v0
        with:
          fail-on: never
          format: markdown
          output: awi-guard-report.md

      - name: Upload scanner report
        if: always()
        uses: actions/upload-artifact@v7
        with:
          name: awi-guard-report
          path: ${{ steps.awi-guard.outputs.report-path }}
```

Available outputs:

| Output | Description |
| --- | --- |
| `report-path` | Absolute path to the generated report |
| `files-scanned` | Workflow files scanned after exclusions |
| `findings` | Total findings, including suppressed and baselined findings |
| `critical` | Active critical findings |
| `high` | Active high findings |
| `medium` | Active medium findings |
| `low` | Active low findings |

For GitHub code scanning, use the ready-to-copy
[SARIF upload example](examples/sarif-upload.yml).

See [docs/adoption.md](docs/adoption.md) for rollout guidance. Ready-to-copy
workflow examples are available in [examples](examples), including advisory,
config/baseline, blocking, and SARIF upload modes.

## Feedback

Did setup fail or was a report hard to interpret?
[Share first-run feedback](https://github.com/jinyounghub/agentic-workflow-guard/issues/new?template=feedback.yml)
with the version, environment and a short synthetic example. Keep private
workflows and credentials out of public issues. See [SECURITY.md](SECURITY.md)
for confidential reports.

## Managing Noise

For real repositories, start with non-blocking mode and then use config files, baselines, and narrow suppressions to manage accepted findings.

See:

- [docs/configuration.md](docs/configuration.md)
- [docs/baselines-and-suppressions.md](docs/baselines-and-suppressions.md)
- [examples](examples)

## Package smoke test

The published npm package is smoke-tested with a clean install and both CLI aliases:

```bash
npm install --save-dev @jin0/agentic-workflow-guard
npx @jin0/agentic-workflow-guard scan --help
npx agentic-workflow-guard --help
npx awi-guard --help
```

See [docs/npm-smoke-test.md](docs/npm-smoke-test.md) for the latest recorded smoke-test snapshot.

## Rules

| Rule | Severity | Detects |
| --- | --- | --- |
| `R001` | Low | AI-related GitHub Action inventory |
| `R101` | High | Untrusted issue, PR, comment, commit, or dispatch input reaching an AI prompt |
| `R102` | Medium/High | AI step in a job with write-scoped token permissions |
| `R103` | High/Critical | AI action running in `pull_request_target` |
| `R104` | Medium/High/Critical | AI step output consumed by a later `run:` step, including direct expressions and one-step env indirection |
| `R105` | High/Critical | AI output reaching sensitive sinks such as `gh pr merge`, `git push`, `npm publish`, cloud CLIs, or deployment commands |
| `R106` | High/Critical | `pull_request_target` or `workflow_run` checking out PR head code |
| `R107` | Medium | AI action not pinned to a full commit SHA |
| `R108` | Medium | AI workflow without explicit `permissions` |
| `R109` | Medium/High/Critical | Secrets exposed directly to an AI action environment |

Severity is intentionally conservative. High and critical findings represent paths where untrusted text, privileged tokens, scripts, or secrets can meet. Medium findings are hardening gaps that often become high risk when combined with other workflow choices.

## Current AI action catalog

The current high-confidence catalog is verified from public official action metadata.
See [docs/ai-action-catalog.md](docs/ai-action-catalog.md) for prompt-boundary
inputs, documented outputs, auth-related inputs, and source links.

- `openai/codex-action`
- `anthropics/claude-code-action`
- `google-github-actions/run-gemini-cli`
- `actions/ai-inference`

The scanner also has a low-confidence pattern detector for action names containing terms such as `codex`, `claude`, `gemini`, `copilot`, `llm`, `openai`, or `anthropic`.

## False positives

This project is conservative by design. Common false positive areas:

- A prompt contains PR text but the agent is truly sandboxed and read-only.
- AI output is printed as data in a later `run:` step. Recognized `echo`/`printf`-style data-only output is reported at lower severity than dynamic execution.
- A provider API key is necessary for the AI action and is isolated from other secrets.
- A version tag is protected by repository policy even though it is not a full SHA.

Prefer narrowing workflow permissions and splitting untrusted analysis from privileged writes. Use baselines for existing findings that still need review, and use suppressions only for narrow accepted findings with a clear reason.

See [docs/data-flow-model.md](docs/data-flow-model.md) for the currently tracked AI-output sources, sinks, and known limitations.

## How this differs from nearby tools

- `zizmor`, `poutine`, and other workflow scanners cover broad GitHub Actions supply-chain risks. This tool focuses on AI prompt boundaries and agent-derived data flow.
- `actionlint` validates workflow syntax, expressions, and action metadata. This tool looks for AI-specific security paths.
- Snyk `agent-scan` and Ramparts focus on AI agent configuration, MCP servers, skills, and tool poisoning. This tool focuses on GitHub Actions workflows.
- AgentLint and AgentLinter focus on agent instruction/config files. This tool focuses on CI workflow execution boundaries.
- PR-Agent and similar tools perform AI review. This tool reviews the workflow that runs AI tools.

## Responsible use

Only scan repositories you own or are authorized to assess. Do not use this project to mass-report public repository issues, publish uncoordinated vulnerability claims, or generate exploit payloads. The test suite uses synthetic vulnerable workflows only.

See [docs/responsible-disclosure.md](docs/responsible-disclosure.md) and [SECURITY.md](SECURITY.md).

## Metrics

Project health and adoption signals are tracked in [docs/metrics.md](docs/metrics.md). Metrics are intentionally conservative and should not list adopters or usage that cannot be verified.

## Contributing

Small, synthetic fixture PRs are welcome. Start with
[CONTRIBUTING.md](CONTRIBUTING.md), [docs/adding-a-rule.md](docs/adding-a-rule.md),
and [docs/fixture-conventions.md](docs/fixture-conventions.md).

## Development

```bash
npm install
npm run lint
npm run build
npm test
npm pack --dry-run
node dist/cli.js scan .github/workflows --format markdown --fail-on never
node dist/cli.js scan tests/fixtures --format markdown --fail-on never
```

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## License

MIT
