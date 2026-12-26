import { renderJsonReport } from "./json-report.js";
import { renderMarkdownReport } from "./markdown-report.js";
import { renderSarifReport } from "./sarif.js";
export function isReportFormat(value) {
    return ["markdown", "json", "sarif"].includes(value);
}
export function isFailThreshold(value) {
    return ["low", "medium", "high", "critical", "never"].includes(value);
}
export function renderReport(format, result) {
    switch (format) {
        case "json":
            return renderJsonReport(result);
        case "markdown":
            return renderMarkdownReport(result);
        case "sarif":
            return renderSarifReport(result);
    }
}
//# sourceMappingURL=report.js.map