import type { ArmorGateEvaluation, ArmorClawFinding } from "./types.ts";

function bulletForFinding(finding: ArmorClawFinding) {
  return `- \`${finding.severity.toUpperCase()}\` ${finding.title} in \`${finding.filePath}:${finding.line}\``;
}

export function buildPullRequestComment(evaluation: ArmorGateEvaluation) {
  const lines: string[] = [];

  lines.push("## ArmorGate CI Security Review");
  lines.push("");
  lines.push(`**Decision:** ${evaluation.blocked ? "Blocked" : "Passed with follow-up"}`);
  lines.push(`**Findings:** ${evaluation.summary.totalFindings}`);
  lines.push("");
  lines.push("### What ArmorClaw found");
  lines.push(...evaluation.summary.findings.map(bulletForFinding));
  lines.push("");

  if (evaluation.policy.reasons.length > 0) {
    lines.push("### Policy enforcement");
    lines.push(...evaluation.policy.reasons.map((reason) => `- ${reason}`));
    lines.push("");
  }

  if (evaluation.intentRequests.length > 0) {
    lines.push("### Intent verification");
    lines.push(...evaluation.intentRequests.map((request) => `- ${request.question} via ${request.channel}`));
    lines.push("");
  }

  if (evaluation.remediations.length > 0) {
    lines.push("### Suggested fixes");
    for (const remediation of evaluation.remediations) {
      lines.push(`#### ${remediation.title}`);
      lines.push(remediation.summary);
      lines.push("");
      lines.push(remediation.patch);
      lines.push("");
    }
  }

  lines.push("### Audit logging");
  lines.push("- Scan outcome, policy decision, and intent verification events were logged to ArmorIQ.");

  return lines.join("\n");
}
