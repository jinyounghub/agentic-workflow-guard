# Adoption Guide

Start in non-blocking mode so maintainers can inspect findings without breaking CI.

## First run

Run `npx @jin0/agentic-workflow-guard scan .github/workflows --fail-on never`
at the root of a repository you maintain. Check the scanned file count first.
In v0.3+, "No files scanned" means the paths matched nothing or exclusions
removed every file. "No AI actions identified" means workflows were read but
no AI steps were identified. Neither status certifies a repository as safe.

## Safe Trial Workflow

```yaml
name: Agentic Workflow Guard

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  awi-guard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: jinyounghub/agentic-workflow-guard@v0
        with:
          paths: .github/workflows
          fail-on: never
          format: markdown
          output: awi-guard-report.md
```

## Recommended Rollout

1. Start with `fail-on: never`.
2. Review the Job Summary. The inventory section is informational, but active inventory entries still count toward severity thresholds.
3. Fix high-confidence findings involving untrusted prompt input, write permissions, secrets, or AI output flowing into scripts.
4. Use a baseline for existing findings that need planned cleanup.
5. Use narrow suppressions only when the finding is accepted and documented with a reason.
6. Move to `fail-on: critical`, then `fail-on: high` once the workflow is quiet.
7. Use SARIF upload only after the team is comfortable with the findings.

See [configuration](configuration.md) and [baselines and suppressions](baselines-and-suppressions.md).

## Require at least one file (v0.3+)

Use this when an empty input should fail the job even in advisory mode:

```yaml
with:
  fail-on: never
  require-files: true
  format: markdown
```

The CLI equivalent is `--require-files --fail-on never`. If zero files remain,
the CLI still writes the report and exits with code 2. It never replaces a
baseline on an empty scan. A scan with files but no findings succeeds.
With a baseline, "new" means not matched by that file, not a time comparison.

## Ready-to-copy Examples

Use the examples that match your rollout stage:

- [Advisory mode](../examples/advisory.yml): start here to collect findings without failing CI.
- [Config and baseline mode](../examples/config-and-baseline.yml): use this when known findings need planned cleanup.
- [Blocking mode](../examples/fail-on-high.yml): use this when the workflow is quiet enough to fail on high and critical findings.
- [SARIF upload](../examples/sarif-upload.yml): use this when you want code scanning alerts.

Example config and baseline files are available in [examples](../examples).

## Responsible Use

Only scan repositories you own or are authorized to assess. Do not mass-report findings to public projects. Use synthetic examples for demos and issue reports.
