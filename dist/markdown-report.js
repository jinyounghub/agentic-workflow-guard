import path from "node:path";
import { ruleUrl } from "./rule-docs.js";
export function renderMarkdownReport(result, cwd = process.cwd()) {
    const { summary, baselineApplied } = result;
    const aiWorkflows = result.workflows.filter((workflow) => workflow.aiSteps.length > 0).length;
    const active = result.results.filter((item) => !item.suppressed && !item.baselined);
    const inventory = active.filter((item) => item.id === "R001");
    const review = active.filter((item) => item.id !== "R001");
    const accepted = result.results.filter((item) => item.suppressed || item.baselined);
    let status = "No items require review";
    if (result.emptyReason) {
        status = `No files scanned. ${result.emptyReason}`;
    }
    else if (review.length > 0) {
        status = "Review required";
    }
    else if (aiWorkflows === 0) {
        status = "No AI actions identified";
    }
    else if (baselineApplied) {
        status = "No new items require review";
    }
    const reviewTitle = baselineApplied ? "New items to review" : "Items to review";
    const lines = [
        "# Agentic Workflow Guard Report",
        "",
        `**${status}**`,
        "",
        `| Workflows scanned | With AI actions | ${reviewTitle} | Inventory only |`,
        "| ---: | ---: | ---: | ---: |",
        `| ${summary.filesScanned} | ${aiWorkflows} | ${review.length} | ${inventory.length} |`,
        "",
        `- Active findings: ${summary.activeFindings} (including inventory)`,
        `- Suppressed findings: ${summary.suppressedFindings}`,
        `- Baselined findings: ${summary.baselinedFindings}`,
        "",
    ];
    if (summary.activeFindings > 0) {
        const counts = summary.bySeverity;
        lines.push(`Active by severity: ${counts.critical} critical, ${counts.high} high, ${counts.medium} medium, ${counts.low} low.`, "");
    }
    const groups = [
        [reviewTitle, review],
        ["AI action inventory", inventory],
        ["Baselined and suppressed", accepted],
    ];
    for (const [title, items] of groups) {
        if (!items.length)
            continue;
        lines.push(`## ${title}`, "");
        if (items === inventory) {
            lines.push("Inventory records AI usage. Its severity still counts toward `fail-on`.", "");
        }
        lines.push("| Rule | Severity | Status | Location | Finding |");
        lines.push("| --- | --- | --- | --- | --- |");
        for (const item of items) {
            lines.push(`| [${item.id}](${ruleUrl(item.id)}) | ${displaySeverity(item)} | ${findingStatus(item, baselineApplied)} | ${escapeCell(location(item, cwd))} | ${escapeCell(item.title)} |`);
        }
        lines.push("");
    }
    if (result.results.length > 0)
        lines.push("## Details", "");
    for (const finding of [...review, ...inventory, ...accepted]) {
        lines.push(`### [${finding.id}](${ruleUrl(finding.id)}): ${finding.title}`);
        lines.push("");
        lines.push(`- Severity: ${displaySeverity(finding)}`);
        lines.push(`- Status: ${findingStatus(finding, baselineApplied)}`);
        lines.push(`- Confidence: ${finding.confidence}`);
        lines.push(`- Location: ${location(finding, cwd)}`);
        if (finding.fingerprint) {
            lines.push(`- Fingerprint: \`${finding.fingerprint}\``);
        }
        if (finding.suppressionReason) {
            lines.push(`- Suppression reason: ${finding.suppressionReason}`);
        }
        lines.push(`- Message: ${finding.message}`);
        lines.push(`- Recommendation: ${finding.recommendation}`);
        if (finding.evidence.length > 0) {
            lines.push(`- Evidence: ${finding.evidence.map((item) => `\`${item}\``).join(", ")}`);
        }
        if (finding.references.length > 0) {
            lines.push(`- References: ${finding.references.join(", ")}`);
        }
        lines.push("");
    }
    return lines.join("\n");
}
function displaySeverity(finding) {
    if (finding.effectiveSeverity && finding.effectiveSeverity !== finding.severity) {
        return `${finding.effectiveSeverity} (was ${finding.severity})`;
    }
    return finding.effectiveSeverity ?? finding.severity;
}
function findingStatus(finding, baselineApplied = false) {
    if (finding.suppressed) {
        return "suppressed";
    }
    if (finding.baselined) {
        return "baselined";
    }
    return baselineApplied ? "new" : "active";
}
function location(finding, cwd) {
    const relative = path.relative(cwd, finding.file) || finding.file;
    return `${relative.replace(/\\/g, "/")}:${finding.line}:${finding.column}`;
}
function escapeCell(value) {
    return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}
//# sourceMappingURL=markdown-report.js.map