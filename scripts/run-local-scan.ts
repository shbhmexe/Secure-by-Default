import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { evaluateScanReport } from "../lib/armorgate-engine.ts";
import type { ArmorClawReport, PullRequestContext } from "../lib/types.ts";

function readArg(flag: string) {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  const inputPath = readArg("--input") ?? "artifacts/armorclaw-report.json";
  const outputPath = readArg("--output") ?? "artifacts/armorgate-result.json";
  const commentPath = readArg("--comment") ?? "artifacts/pr-comment.md";

  const reportContents = await readFile(inputPath, "utf8");
  const report = JSON.parse(reportContents) as ArmorClawReport;

  const pullRequest = buildPullRequestContext(report.repository);
  const evaluation = await evaluateScanReport({
    report,
    pullRequest,
    environment: process.env.ARMORIQ_ENVIRONMENT ?? "local-cli"
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  await mkdir(path.dirname(commentPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(evaluation, null, 2), "utf8");
  await writeFile(commentPath, evaluation.prComment, "utf8");

  process.stdout.write(`ArmorGate evaluation saved to ${outputPath}\n`);

  if (evaluation.blocked) {
    process.stderr.write("ArmorGate blocked this pull request.\n");
    process.exitCode = 1;
  }
}

function buildPullRequestContext(repository: string): PullRequestContext | undefined {
  const prNumber = process.env.GITHUB_PR_NUMBER;
  if (!prNumber) {
    return {
      repository,
      number: 0,
      title: "Local security demo run",
      author: process.env.USERNAME ?? "local-user",
      baseBranch: "main",
      headBranch: "local-scan",
      sha: process.env.GITHUB_SHA
    };
  }

  return {
    repository: process.env.GITHUB_REPOSITORY ?? repository,
    number: Number(prNumber),
    title: "GitHub Pull Request Security Scan",
    author: process.env.GITHUB_ACTOR ?? "github-actions",
    baseBranch: "main",
    headBranch: process.env.GITHUB_HEAD_REF ?? "pull-request",
    sha: process.env.GITHUB_SHA
  };
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
  process.exit(1);
});
