export type Severity = "low" | "medium" | "high" | "critical";
export type Confidence = "low" | "medium" | "high";
export type ReportFormat = "markdown" | "json" | "sarif";
export type FailThreshold = Severity | "never";
export type AiActionKind = "coding-agent" | "ai-inference" | "assistant" | "unknown";

export interface RuleResult {
  id: string;
  title: string;
  severity: Severity;
  effectiveSeverity?: Severity;
  confidence: Confidence;
  file: string;
  line: number;
  column: number;
  message: string;
  evidence: string[];
  recommendation: string;
  references: string[];
  tags: string[];
  fingerprint?: string;
  suppressed?: boolean;
  suppressionReason?: string;
  suppressionSource?: "config" | "inline";
  baselined?: boolean;
}

export interface Location {
  line: number;
  column: number;
}

export interface WorkflowFile {
  filePath: string;
  content: string;
  data: unknown;
}

export interface WorkflowStep {
  id?: string;
  name?: string;
  uses?: string;
  run?: string;
  with?: Record<string, unknown>;
  env?: Record<string, unknown>;
  raw: Record<string, unknown>;
  index: number;
  line: number;
  column: number;
}

export interface WorkflowJob {
  id: string;
  name?: string;
  permissions?: unknown;
  steps: WorkflowStep[];
  raw: Record<string, unknown>;
  line: number;
  column: number;
}

export interface AiActionMatch {
  owner: string;
  repo: string;
  ref?: string;
  confidence: Confidence;
  source: "catalog" | "pattern";
  matchedPattern?: string;
  catalogEntry?: AiActionCatalogEntry;
}

export interface AiStep {
  job: WorkflowJob;
  step: WorkflowStep;
  action: AiActionMatch;
}

export interface AiActionCatalogEntry {
  owner: string;
  repo: string;
  kind: AiActionKind;
  knownInputsPromptBoundary: string[];
  knownOutputsAgentDerived: string[];
  knownAuthInputs: string[];
  knownSecretEnv: string[];
  defaultCapabilities: string[];
  docsUrl: string;
  sourceUrl: string;
  marketplaceUrl?: string;
  actionYmlUrl: string;
  lastVerified: string;
  verificationNotes: string;
  notes: string;
}

export interface ParsedWorkflow {
  file: WorkflowFile;
  triggers: string[];
  topLevelPermissions?: unknown;
  jobs: WorkflowJob[];
  aiSteps: AiStep[];
}

export interface ScanOptions {
  paths?: string[];
  failOn?: FailThreshold;
  cwd?: string;
  configPath?: string;
  baselinePath?: string;
}

export interface ScanSummary {
  filesScanned: number;
  findings: number;
  activeFindings: number;
  suppressedFindings: number;
  baselinedFindings: number;
  bySeverity: Record<Severity, number>;
}

export interface ScanResult {
  emptyReason?: string;
  baselineApplied?: boolean;
  results: RuleResult[];
  workflows: ParsedWorkflow[];
  summary: ScanSummary;
}

export interface RuleContext {
  workflow: ParsedWorkflow;
}

export type Rule = (context: RuleContext) => RuleResult[];

export interface GuardConfig {
  rules?: Record<string, RuleConfig>;
  exclude?: {
    paths?: string[];
  };
  suppressions?: ConfigSuppression[];
}

export interface RuleConfig {
  enabled?: boolean;
  severity?: Severity;
}

export interface ConfigSuppression {
  id: string;
  file: string;
  reason: string;
  expires?: string;
}

export interface BaselineFile {
  version: 1;
  findings: BaselineFinding[];
}

export interface BaselineFinding {
  id: string;
  file: string;
  fingerprint: string;
}

export const severityOrder: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export function isAtLeastSeverity(severity: Severity, threshold: FailThreshold): boolean {
  if (threshold === "never") {
    return false;
  }
  return severityOrder[severity] >= severityOrder[threshold];
}

export function emptySeverityCounts(): Record<Severity, number> {
  return {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  };
}
