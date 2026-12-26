import { renderJsonReport } from "./json-report.js";
import { renderMarkdownReport } from "./markdown-report.js";
import { renderSarifReport } from "./sarif.js";
import type { FailThreshold, ReportFormat, ScanResult } from "./types.js";

export function isReportFormat(value: string): value is ReportFormat {
  return ["markdown", "json", "sarif"].includes(value);
}

export function isFailThreshold(value: string): value is FailThreshold {
  return ["low", "medium", "high", "critical", "never"].includes(value);
}

export function renderReport(format: ReportFormat, result: ScanResult): string {
  switch (format) {
    case "json":
      return renderJsonReport(result);
    case "markdown":
      return renderMarkdownReport(result);
    case "sarif":
      return renderSarifReport(result);
  }
}
