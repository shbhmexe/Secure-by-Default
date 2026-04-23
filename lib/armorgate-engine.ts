import { createArmorIQClient } from "./armoriq-client.ts";
import { generateRemediationSuggestions } from "./auto-remediation.ts";
import { buildPullRequestComment } from "./pr-comment.ts";
import type {
  ArmorClawFinding,
  ArmorClawReport,
  ArmorGateEvaluation,
  AuditEvent,
  IntentVerificationRequest,
  PullRequestContext,
  Severity
} from "./types.ts";

interface EvaluateScanReportOptions {
  report: ArmorClawReport;
  pullRequest?: PullRequestContext;
  environment: string;
}

function countSeverities(findings: ArmorClawFinding[]): Record<Severity, number> {
  return findings.reduce<Record<Severity, number>>(
    (accumulator, finding) => {
      accumulator[finding.severity] += 1;
      return accumulator;
    },
    {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    }
  );
}

export async function evaluateScanReport({
  report,
  pullRequest,
  environment
}: EvaluateScanReportOptions): Promise<ArmorGateEvaluation> {
  const armorIQ = createArmorIQClient({
    environment,
    repository: report.repository
  });

  const severityCounts = countSeverities(report.findings);
  const policy = await armorIQ.policy.evaluate(report.findings);
  const auditEvents: AuditEvent[] = [];

  auditEvents.push(
    await armorIQ.audit.log({
      action: "scan.completed",
      outcome: "success",
      details: {
        repository: report.repository,
        branch: report.branch,
        findings: report.findings.length,
        severityCounts
      }
    })
  );

  const intentRequests: IntentVerificationRequest[] = [];

  for (const finding of report.findings.filter((entry) => entry.severity === "medium")) {
    const request = await armorIQ.intent.verify({
      finding,
      pullRequest,
      message: `Did you intentionally leave port ${String(finding.metadata?.port ?? "unknown")} open for testing?`
    });
    intentRequests.push(request);
    auditEvents.push(
      await armorIQ.audit.log({
        action: "intent.requested",
        outcome: "success",
        details: {
          findingId: finding.id,
          question: request.question,
          repository: pullRequest?.repository ?? report.repository
        }
      })
    );
  }

  if (policy.decision === "block") {
    auditEvents.push(
      await armorIQ.audit.log({
        action: "policy.blocked-pr",
        outcome: "failure",
        details: {
          repository: pullRequest?.repository ?? report.repository,
          pullRequestNumber: pullRequest?.number,
          reasons: policy.reasons
        }
      })
    );
  }

  const remediations = generateRemediationSuggestions(report.findings);

  for (const remediation of remediations) {
    auditEvents.push(
      await armorIQ.audit.log({
        action: "remediation.suggested",
        outcome: "success",
        details: {
          findingId: remediation.findingId,
          title: remediation.title
        }
      })
    );
  }

  const baseEvaluation: ArmorGateEvaluation = {
    blocked: policy.decision === "block",
    policy,
    intentRequests,
    auditEvents,
    remediations,
    prComment: "",
    summary: {
      totalFindings: report.findings.length,
      severityCounts,
      findings: report.findings
    }
  };

  baseEvaluation.prComment = buildPullRequestComment(baseEvaluation);
  return baseEvaluation;
}
