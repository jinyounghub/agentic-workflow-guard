# npm Smoke Test

This document records installation checks for the published npm package. It is intentionally factual: it only records commands that were run and the observed result.

## Snapshot: 2026-12-26 UTC after v0.3.0

Windows, Node.js `v24.16.0`, npm `12.0.2`. Both versions were installed
from the public npm registry in separate temporary projects. Registry
integrity values matched the tarballs attached to the GitHub releases.

| Check | Result |
| --- | --- |
| `npm install --ignore-scripts @jin0/agentic-workflow-guard@0.2.2` | Both CLI names emitted SARIF with driver version 0.2.2. |
| `npm install --ignore-scripts @jin0/agentic-workflow-guard@latest` | Both CLI names emitted SARIF with driver version 0.3.0. |
| Markdown on the safe fixtures | 4 scanned, 3 with AI actions, 0 review items, 3 inventory entries. |
| Missing path with `--require-files --fail-on never --format json` | Both CLI names exited with code 2 and still produced JSON with zero scanned files. |
| README quick start in a separate project with an empty npm cache | `npx @jin0/agentic-workflow-guard scan .github/workflows --fail-on never` scanned one workflow. |
| Unpinned npx invocation on the demo | Resolved 0.3.0. The Markdown matched the [expected report](https://github.com/jinyounghub/agentic-workflow-guard-demo/blob/e7fd72f/expected-report.md) after line-ending normalization. |

## Snapshot: 2026-07-05 UTC after v0.2.0

Environment:

| Check | Result |
| --- | --- |
| Node.js | `v24.16.0` |
| npm | `11.13.0` |
| Package | `@jin0/agentic-workflow-guard` |
| Version | `0.2.0` |
| Dist tag | `latest: 0.2.0` |
| Registry visibility | `public` |

Registry metadata:

```json
{
  "name": "@jin0/agentic-workflow-guard",
  "version": "0.2.0",
  "dist-tags": {
    "latest": "0.2.0"
  }
}
```

Fresh install check:

```bash
npm init -y
npm install --save-dev @jin0/agentic-workflow-guard@0.2.0
npx agentic-workflow-guard --help
npx awi-guard --help
npx agentic-workflow-guard scan --help
```

Observed result:

| Check | Result |
| --- | --- |
| Install from npm | Pass |
| Installed dependency audit | `found 0 vulnerabilities` |
| `npx agentic-workflow-guard --help` | Pass, exit code 0 |
| `npx awi-guard --help` | Pass, exit code 0 |
| `npx agentic-workflow-guard scan --help` | Pass, exit code 0 |

## Snapshot: 2026-07-04 UTC

Environment:

| Check | Result |
| --- | --- |
| Node.js | `v24.16.0` |
| npm | `11.13.0` |
| Package | `@jin0/agentic-workflow-guard` |
| Version | `0.1.0` |
| Dist tag | `latest: 0.1.0` |
| Registry visibility | `public` |

Registry metadata:

```json
{
  "name": "@jin0/agentic-workflow-guard",
  "version": "0.1.0",
  "dist-tags": {
    "latest": "0.1.0"
  },
  "repository": {
    "type": "git",
    "url": "git+https://github.com/jinyounghub/agentic-workflow-guard.git"
  },
  "bin": {
    "agentic-workflow-guard": "dist/cli.js",
    "awi-guard": "dist/cli.js"
  }
}
```

Fresh install check:

```bash
npm init -y
npm install --save-dev @jin0/agentic-workflow-guard@0.1.0
npx agentic-workflow-guard --help
npx awi-guard --help
npx @jin0/agentic-workflow-guard scan --help
```

Observed result:

| Check | Result |
| --- | --- |
| Install from npm | Pass |
| Installed dependency audit | `found 0 vulnerabilities` |
| `npx agentic-workflow-guard --help` | Pass, exit code 0 |
| `npx awi-guard --help` | Pass, exit code 0 |
| `npx @jin0/agentic-workflow-guard scan --help` | Pass, exit code 0 |

Package dry-run check:

```bash
npm pack --dry-run
```

Expected package contents:

- `dist/`
- `action.yml`
- `README.md`
- `LICENSE`
- `SECURITY.md`
- `package.json`

The npm package intentionally excludes source, tests, fixtures, and project planning docs. The GitHub repository remains the source of truth for development materials.
