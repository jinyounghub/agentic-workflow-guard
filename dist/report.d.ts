import type { FailThreshold, ReportFormat, ScanResult } from "./types.js";
export declare function isReportFormat(value: string): value is ReportFormat;
export declare function isFailThreshold(value: string): value is FailThreshold;
export declare function renderReport(format: ReportFormat, result: ScanResult): string;
