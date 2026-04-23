import type { ArmorClawFinding, RemediationSuggestion } from "./types.ts";

export function generateRemediationSuggestions(findings: ArmorClawFinding[]): RemediationSuggestion[] {
  return findings.flatMap((finding) => {
    if (finding.ruleId === "secret.aws.hardcoded") {
      const envVar = String(finding.metadata?.envVar ?? "AWS_ACCESS_KEY_ID");
      return [
        {
          findingId: finding.id,
          title: "Replace hardcoded AWS key with an environment variable",
          summary: "Rotate the leaked credential and inject the value through runtime configuration instead of source control.",
          patch: [
            "```diff",
            `--- a/${finding.filePath}`,
            `+++ b/${finding.filePath}`,
            "@@",
            "-export const awsAccessKeyId = 'AKIAIOSFODNN7EXAMPLE';",
            `+export const awsAccessKeyId = process.env.${envVar} ?? '';`,
            "+",
            "+if (!process.env.AWS_ACCESS_KEY_ID) {",
            "+  throw new Error('Missing AWS_ACCESS_KEY_ID environment variable.');",
            "+}",
            "```"
          ].join("\n")
        }
      ];
    }

    if (finding.ruleId === "config.port.public") {
      return [
        {
          findingId: finding.id,
          title: "Bind the development port to localhost",
          summary: "Limit the exposed service to local traffic unless the PR includes an explicit exception.",
          patch: [
            "```diff",
            `--- a/${finding.filePath}`,
            `+++ b/${finding.filePath}`,
            "@@",
            "-      - '8080:8080'",
            "+      - '127.0.0.1:8080:8080'",
            "```"
          ].join("\n")
        }
      ];
    }

    return [];
  });
}
