import type { RemediationSuggestion, Severity } from "./types.ts";

export function formatSeverityCounts(counts: Record<Severity, number>) {
  return `${counts.critical}C / ${counts.high}H / ${counts.medium}M / ${counts.low}L`;
}

export function summarizeRemediations(remediations: RemediationSuggestion[]) {
  if (remediations.length === 0) {
    return "No automatic fixes were needed.";
  }

  if (remediations.length === 1) {
    return `1 targeted fix suggestion is ready for the PR.`;
  }

  return `${remediations.length} targeted fix suggestions are ready for the PR.`;
}
