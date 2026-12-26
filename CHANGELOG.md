# Changelog

All notable changes to this project will be documented in this file.

## Unreleased

## 0.3.0 - 2026-12-26

- Separate active review items, AI action inventory and accepted findings in Markdown and GitHub job summaries. Mark new findings only when comparing with a baseline.
- Link rule IDs to versioned documentation from Markdown and SARIF.
- Opt into `--require-files` or the Action's `require-files: true` to fail on empty input after exclusions. Preserve an existing baseline on empty scans.
- Keep JSON, severity thresholds and fingerprints compatible. Add a local quick start, report preview and feedback form.

## 0.2.2 - 2026-12-26

- Run the GitHub Action and CI on Node 24. Use a Node 24-compatible runner.
- Validate format and failure thresholds consistently in the CLI and Action.
- Warn when no workflows match or all are excluded. Expose `files-scanned` in the Action.
- Default Markdown and JSON output to `awi-guard.md` and `awi-guard.json`. Set `output` explicitly if another step expects the old filename.
- Report the package version in SARIF. Verify the bundled Action and installed CLI in CI.

## 0.2.1 - 2026-07-17

- Declare the GitHub Action report path and severity-count outputs in `action.yml`.
- Add a metadata test that keeps declared Action outputs aligned with the runtime.
- Put the advisory quick start, real synthetic report preview, demo run, and Marketplace link near the top of the README.

- Update project metrics after linking the public synthetic demo repository.
- Link the public synthetic demo repository from the README.
- Add public v0.2 launch plan and aggregate interest-signal tracking guide.
- Add public v0.2 announcement notes and discovery metadata guidance.
- Update first-party GitHub Actions in CI and examples to current Node 24 runtime lines.
- Add v0.2 adoption examples for advisory, config/baseline, and blocking rollout modes.

## 0.2.0 - 2026-07-05

- Add config file support for rule disabling, severity overrides, path excludes, and narrow suppressions.
- Add baseline support for accepted existing findings.
- Add finding fingerprints and active/suppressed/baselined report state.
- Improve GitHub expression handling and one-step env data-flow detection for AI output references.
- Add verified AI action catalog metadata and documentation.
- Add contributor onboarding docs and beginner-friendly synthetic fixtures.

## 0.1.1 - 2026-07-05

- Add public package smoke-test evidence, self-scan CI artifacts, and project health metrics.
- Remove private planning material from the public repository.
- Add adoption guidance and release checklist documentation.
- Improve README badges, package usage examples, and public maturity notes.

## 0.1.0 - 2026-07-04

- Initial TypeScript CLI and GitHub Action scaffold.
- Added deterministic scanner for GitHub Actions workflow files.
- Added AI action, untrusted context, and sensitive sink catalogs.
- Added rules `R001` through `R109`.
- Added Markdown, JSON, and SARIF report output.
- Added synthetic vulnerable and safe fixtures.
- Added docs for threat model, rule catalog, comparison, and responsible disclosure.
