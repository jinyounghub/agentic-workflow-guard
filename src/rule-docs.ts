import { version } from "./version.cjs";

export function ruleUrl(id: string): string {
  return `https://github.com/jinyounghub/agentic-workflow-guard/blob/v${version}/docs/rule-catalog.md#${id.toLowerCase()}`;
}
