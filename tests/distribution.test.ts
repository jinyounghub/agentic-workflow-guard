import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { parse } from "yaml";

const root = fileURLToPath(new URL("../", import.meta.url));
const fixtures = path.join(root, "tests/fixtures");
const metadata = parse(readFileSync(path.join(root, "action.yml"), "utf8"));
const { version } = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
let cwd: string;

beforeEach(() => {
  cwd = mkdtempSync(path.join(tmpdir(), "awg-dist-"));
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

function read(name: string) {
  return readFileSync(path.join(cwd, name), "utf8");
}

function action(inputs: Record<string, string> = {}) {
  const env: NodeJS.ProcessEnv = {
    GITHUB_OUTPUT: path.join(cwd, "outputs"),
    GITHUB_STEP_SUMMARY: path.join(cwd, "summary"),
  };
  for (const key of Object.keys(metadata.inputs)) {
    const value = inputs[key] ?? metadata.inputs[key].default;
    if (value !== undefined) env[`INPUT_${key.toUpperCase()}`] = String(value);
  }
  for (const file of ["outputs", "summary"]) writeFileSync(path.join(cwd, file), "");
  return spawnSync(process.execPath, [path.join(root, metadata.runs.main)], {
    cwd,
    env,
    encoding: "utf8",
  });
}

function cli(...args: string[]) {
  return spawnSync(process.execPath, [path.join(root, "dist/cli.js"), "scan", ...args], {
    cwd,
    encoding: "utf8",
  });
}

describe("packaged CLI and bundled Action", () => {
  it("uses the real package version in both SARIF drivers", () => {
    const paths = path.join(fixtures, "safe");
    const run = action({ paths });
    expect(run.status, run.stderr + run.stdout).toBe(0);
    const report = JSON.parse(read("awi-guard.sarif"));
    expect(report.runs[0].tool.driver.semanticVersion).toBe(version);
    const rule = report.runs[0].tool.driver.rules[0];
    expect(rule.helpUri).toContain(`/blob/v${version}/docs/rule-catalog.md#r001`);
    expect(rule.help.markdown).toContain(rule.helpUri);
    const output = cli(paths, "--format", "sarif");
    expect(output.status).toBe(0);
    expect(JSON.parse(output.stdout)).toEqual(report);
    expect(read("outputs")).toMatch(/files-scanned<<[^\n]+\n4\r?\n/);
    expect(read("summary")).toContain("# Agentic Workflow Guard Report");
  });

  it.each([
    ["markdown", "awi-guard.md"],
    ["json", "awi-guard.json"],
    ["json", "reports/custom.json"],
  ])("writes %s to %s and returns its path", (format, file) => {
    const run = action({
      format,
      paths: path.join(fixtures, "safe"),
      ...(file.includes("/") ? { output: file } : {}),
    });
    expect(run.status, run.stderr + run.stdout).toBe(0);
    expect(read("outputs")).toContain(path.join(cwd, file));
    if (format === "json") {
      expect(JSON.parse(read(file)).summary.filesScanned).toBe(4);
    } else {
      expect(read(file)).toBe(read("summary"));
    }
  });

  it.each(["format", "fail-on"])("rejects invalid %s on both entry points", (key) => {
    const run = action({ [key]: "typo" });
    expect(run.status).toBe(1);
    expect(run.stdout).toContain(`Invalid ${key} value`);
    expect(read("outputs")).toBe("");
    expect(cli(`--${key}`, "typo").status).toBe(2);
  });

  it("warns without contaminating JSON and distinguishes excluded workflows", () => {
    const missing = cli("missing", "--format", "json");
    expect(missing.status).toBe(0);
    expect(missing.stderr).toContain("No workflow files matched");
    expect(JSON.parse(missing.stdout).summary.filesScanned).toBe(0);
    const empty = action({ paths: "missing" });
    expect(empty.status).toBe(0);
    expect(empty.stdout).toContain("::warning::No workflow files matched");
    expect(read("summary")).not.toContain("No Agentic Workflow Injection findings");
    writeFileSync(path.join(cwd, "test.yml"), "name: test\n");
    writeFileSync(path.join(cwd, "config.yml"), "exclude:\n  paths: [test.yml]\n");
    const excluded = cli("test.yml", "--config", "config.yml");
    expect(excluded.status).toBe(0);
    expect(excluded.stderr).toContain("excluded by configuration");
    expect(cli("test.yml", "--config", "config.yml", "--require-files").status).toBe(2);
  });

  it("requires files independently of severity, but still produces both reports", () => {
    const options = ["--require-files", "--fail-on", "never"];
    const missing = cli("missing", "--format", "json", ...options);
    expect(missing.status).toBe(2);
    expect(missing.stderr).toContain("Error: No workflow files matched");
    expect(JSON.parse(missing.stdout).summary.filesScanned).toBe(0);
    const empty = action({ paths: "missing", "require-files": "true", "fail-on": "never" });
    expect(empty.status).toBe(1);
    expect(empty.stdout).toContain("::error::No workflow files matched");
    expect(read("summary")).toContain("No files scanned");
    expect(read("outputs")).toMatch(/files-scanned<<[^\n]+\n0\r?\n/);
    expect(JSON.parse(read("awi-guard.sarif")).runs[0].results).toEqual([]);
    writeFileSync(path.join(cwd, "workflow.yml"), "name: sample\njobs: {}\n");
    const clean = cli("workflow.yml", ...options);
    expect(clean.status).toBe(0);
    expect(clean.stdout).toContain("No AI actions identified");
    expect(action({ paths: "workflow.yml", "require-files": "true" }).status).toBe(0);
  });

  it("does not replace a previous baseline after an empty scan", () => {
    writeFileSync(path.join(cwd, "baseline.json"), "existing");
    for (const args of [[], ["--require-files"]]) {
      cli("missing", "--write-baseline", "baseline.json", ...args);
      expect(read("baseline.json")).toBe("existing");
    }
  });
});
