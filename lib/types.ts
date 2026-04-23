export type Severity = "critical" | "high" | "medium" | "low";

export interface ArmorClawFinding {
  id: string;
  title: string;
  category: "secret" | "misconfiguration" | "cve";
  severity: Severity;
  description: string;
  filePath: string;
  line: number;
  ruleId: string;
  remediation?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface ArmorClawReport {
  generatedAt: string;
  repository: string;
  branch: string;
  findings: ArmorClawFinding[];
}

export interface PullRequestContext {
  repository: string;
  number: number;
  title: string;
  author: string;
  headBranch: string;
  baseBranch: string;
  sha?: string;
}

export interface PolicyEvaluationResult {
  decision: "allow" | "block";
  blockedFindings: ArmorClawFinding[];
  reasons: string[];
}

export interface IntentVerificationRequest {
  findingId: string;
  status: "needs-attestation" | "verified";
  question: string;
  channel: "slack" | "pr-comment";
}

export interface AuditEvent {
  action: string;
  outcome: "success" | "failure";
  details: Record<string, unknown>;
}

export interface RemediationSuggestion {
  findingId: string;
  title: string;
  summary: string;
  patch: string;
}

export interface ArmorGateEvaluation {
  blocked: boolean;
  policy: PolicyEvaluationResult;
  intentRequests: IntentVerificationRequest[];
  auditEvents: AuditEvent[];
  remediations: RemediationSuggestion[];
  prComment: string;
  summary: {
    totalFindings: number;
    severityCounts: Record<Severity, number>;
    findings: ArmorClawFinding[];
  };
}
