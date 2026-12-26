#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { writeBaselineFile } from "./noise-control.js";
import { isFailThreshold, isReportFormat, renderReport } from "./report.js";
import { scan, shouldFail } from "./scanner.js";
async function main() {
    const options = parseArgs(process.argv.slice(2));
    const result = await scan({
        paths: options.paths,
        failOn: options.failOn,
        configPath: options.configPath,
        baselinePath: options.baselinePath,
    });
    if (result.emptyReason) {
        console.error(`${options.requireFiles ? "Error" : "Warning"}: ${result.emptyReason}`);
        if (options.writeBaselinePath)
            console.error("Baseline not written: no files scanned.");
    }
    const report = renderReport(options.format, result);
    if (options.writeBaselinePath && !result.emptyReason) {
        await writeBaselineFile(options.writeBaselinePath, result, process.cwd());
        if (options.verbose) {
            console.error(`Wrote baseline to ${path.resolve(process.cwd(), options.writeBaselinePath)}`);
        }
    }
    if (options.output) {
        const output = path.resolve(process.cwd(), options.output);
        await mkdir(path.dirname(output), { recursive: true });
        await writeFile(output, report, "utf8");
        if (options.verbose) {
            console.error(`Wrote ${options.format} report to ${output}`);
        }
    }
    else {
        process.stdout.write(report);
    }
    if (options.requireFiles && result.emptyReason) {
        process.exitCode = 2;
    }
    else if (shouldFail(result.results, options.failOn)) {
        process.exitCode = 1;
    }
}
function parseArgs(args) {
    const queue = [...args];
    const command = queue[0] && !queue[0].startsWith("-") ? queue.shift() : "scan";
    if (command !== "scan") {
        usage(`Unknown command: ${command}`);
    }
    const options = {
        paths: [],
        format: "markdown",
        failOn: "high",
        failOnProvided: false,
        requireFiles: false,
        verbose: false,
    };
    while (queue.length > 0) {
        const arg = queue.shift();
        if (!arg) {
            continue;
        }
        if (arg === "--path") {
            options.paths.push(requireValue(arg, queue));
        }
        else if (arg === "--format") {
            const value = requireValue(arg, queue);
            if (!isReportFormat(value)) {
                usage(`Invalid --format value: ${value}`);
            }
            options.format = value;
        }
        else if (arg === "--output") {
            options.output = requireValue(arg, queue);
        }
        else if (arg === "--fail-on") {
            const value = requireValue(arg, queue);
            if (!isFailThreshold(value)) {
                usage(`Invalid --fail-on value: ${value}`);
            }
            options.failOn = value;
            options.failOnProvided = true;
        }
        else if (arg === "--config") {
            options.configPath = requireValue(arg, queue);
        }
        else if (arg === "--baseline") {
            options.baselinePath = requireValue(arg, queue);
        }
        else if (arg === "--write-baseline") {
            options.writeBaselinePath = requireValue(arg, queue);
        }
        else if (arg === "--require-files") {
            options.requireFiles = true;
        }
        else if (arg === "--no-color") {
            // Reports are plain text today; this option is reserved for CLI compatibility.
        }
        else if (arg === "--verbose") {
            options.verbose = true;
        }
        else if (arg === "--help" || arg === "-h") {
            usage();
        }
        else if (arg.startsWith("-")) {
            usage(`Unknown option: ${arg}`);
        }
        else {
            options.paths.push(arg);
        }
    }
    if (options.paths.length === 0) {
        options.paths = [".github/workflows"];
    }
    if (options.writeBaselinePath && !options.failOnProvided) {
        options.failOn = "never";
    }
    return options;
}
function requireValue(option, queue) {
    const value = queue.shift();
    if (!value || value.startsWith("-")) {
        usage(`${option} requires a value`);
    }
    return value;
}
function usage(error) {
    if (error) {
        console.error(error);
        console.error("");
    }
    console.error(`Usage:
  agentic-workflow-guard scan [path] [--config file] [--baseline file] [--format markdown|json|sarif] [--output file] [--fail-on low|medium|high|critical|never] [--require-files]

  --require-files  Exit 2 if no workflow files remain after exclusions, even with --fail-on never.

Examples:
  agentic-workflow-guard scan
  agentic-workflow-guard scan .github/workflows --format markdown
  agentic-workflow-guard scan --config awi-guard.config.yml --baseline awi-guard.baseline.json
  agentic-workflow-guard scan --write-baseline awi-guard.baseline.json
  agentic-workflow-guard scan --format sarif --output awi-guard.sarif --fail-on high`);
    process.exit(error ? 2 : 0);
}
main().catch((error) => {
    console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
    process.exitCode = 1;
});
//# sourceMappingURL=cli.js.map