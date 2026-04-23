import * as ArmorIQSdk from "@armoriq/sdk";
import type {
  ArmorClawFinding,
  AuditEvent,
  IntentVerificationRequest,
  PolicyEvaluationResult,
  PullRequestContext
} from "./types.ts";

type ArmorIQConstructor = new (config: Record<string, unknown>) => {
  capturePlan: (llm: string, prompt: string, plan?: Record<string, unknown>, metadata?: Record<string, unknown>) => unknown;
  getIntentToken: (planCapture: unknown, policy?: Record<string, unknown>, validitySeconds?: number) => Promise<{
    tokenId?: string;
    planId?: string;
  }>;
  verifyToken?: (intentToken: unknown) => Promise<boolean>;
  updatePlanStatus?: (planId: string, status: string) => Promise<void>;
  completePlan?: (planId: string) => Promise<void>;
};

export function createArmorIQClient(config: Record<string, unknown>) {
  const sdk = ArmorIQSdk as Record<string, unknown>;
  const Constructor = (sdk.ArmorIQ ?? sdk.ArmorIQClient) as ArmorIQConstructor | undefined;

  if (!Constructor) {
    throw new Error(
      "Installed @armoriq/sdk does not expose ArmorIQ or ArmorIQClient. Check the SDK version and update lib/armoriq-client.ts for the official constructor."
    );
  }

  const runtimeClient = new Constructor({
    apiKey: process.env.ARMORIQ_API_KEY,
    userId: process.env.ARMORIQ_USER_ID ?? process.env.USER_ID,
    agentId: process.env.ARMORIQ_AGENT_ID ?? process.env.AGENT_ID ?? "armorgate-ci",
    contextId: process.env.ARMORIQ_CONTEXT_ID ?? process.env.CONTEXT_ID ?? "default",
    iapEndpoint: process.env.ARMORIQ_IAP_ENDPOINT ?? process.env.IAP_ENDPOINT,
    proxyEndpoint: process.env.ARMORIQ_PROXY_ENDPOINT ?? process.env.PROXY_ENDPOINT,
    backendEndpoint: process.env.ARMORIQ_BACKEND_ENDPOINT ?? process.env.BACKEND_ENDPOINT,
    useProduction: process.env.ARMORIQ_ENV !== "development",
    ...config
  });

  return {
    policy: {
      async evaluate(findings: ArmorClawFinding[]): Promise<PolicyEvaluationResult> {
        const plan = {
          goal: "Evaluate ArmorClaw security findings before pull request merge",
          steps: findings.map((finding) => ({
            action: "evaluate_security_finding",
            tool: "armorgate-policy",
            mcp: "armorgate-ci",
            inputs: {
              id: finding.id,
              severity: finding.severity,
              category: finding.category,
              ruleId: finding.ruleId,
              filePath: finding.filePath
            }
          }))
        };
        const capturedPlan = runtimeClient.capturePlan(
          "armorgate-ci",
          "Enforce pull request security policy from ArmorClaw findings",
          plan,
          { source: "armorgate-ci", function: "policy.evaluate" }
        );

        await runtimeClient.getIntentToken(capturedPlan, {
          blockOnSeverity: ["critical"],
          requireIntentVerificationForSeverity: ["medium"],
          source: "ArmorGate CI"
        });

        const blockedFindings = findings.filter((finding) => finding.severity === "critical");

        return {
          decision: blockedFindings.length > 0 ? "block" : "allow",
          blockedFindings,
          reasons:
            blockedFindings.length > 0
              ? blockedFindings.map((finding) => `Critical policy violation: ${finding.title} in ${finding.filePath}:${finding.line}`)
              : ["ArmorIQ issued an intent token and no critical findings were present."]
        };
      }
    },
    intent: {
      async verify(input: {
        finding: ArmorClawFinding;
        pullRequest?: PullRequestContext;
        message: string;
      }): Promise<IntentVerificationRequest> {
        const capturedPlan = runtimeClient.capturePlan(
          "armorgate-ci",
          input.message,
          {
            goal: "Verify developer intent for a medium-risk security finding",
            steps: [
              {
                action: "request_intent_attestation",
                tool: "pull-request-comment",
                mcp: "armorgate-ci",
                inputs: {
                  findingId: input.finding.id,
                  pullRequest: input.pullRequest?.number,
                  message: input.message
                }
              }
            ]
          },
          { source: "armorgate-ci", function: "intent.verify" }
        );

        const token = await runtimeClient.getIntentToken(capturedPlan, {
          approvalRequired: true,
          severity: input.finding.severity
        });

        if (runtimeClient.verifyToken) {
          await runtimeClient.verifyToken(token);
        }

        return {
          findingId: input.finding.id,
          status: "needs-attestation",
          question: input.message,
          channel: process.env.SLACK_WEBHOOK_URL ? "slack" : "pr-comment"
        };
      }
    },
    audit: {
      async log(eventDetails: AuditEvent): Promise<AuditEvent> {
        const capturedPlan = runtimeClient.capturePlan(
          "armorgate-ci",
          `Audit ArmorGate event: ${eventDetails.action}`,
          {
            goal: "Record ArmorGate CI security event for audit evidence",
            steps: [
              {
                action: "record_security_audit_event",
                tool: "armoriq-audit",
                mcp: "armorgate-ci",
                inputs: eventDetails
              }
            ]
          },
          { source: "armorgate-ci", function: "audit.log" }
        );

        const token = await runtimeClient.getIntentToken(capturedPlan, {
          auditOnly: true,
          action: eventDetails.action
        });

        if (token.planId && runtimeClient.completePlan) {
          await runtimeClient.completePlan(token.planId);
        } else if (token.planId && runtimeClient.updatePlanStatus) {
          await runtimeClient.updatePlanStatus(token.planId, "completed");
        }

        return eventDetails;
      }
    }
  };
}
