import { NextResponse } from "next/server";
import { evaluateScanReport } from "@/lib/armorgate-engine";
import type { ArmorClawReport, PullRequestContext } from "@/lib/types";

interface EvaluateScanRequest {
  report: ArmorClawReport;
  pullRequest?: PullRequestContext;
}

export async function POST(request: Request) {
  const payload = (await request.json()) as EvaluateScanRequest;

  if (!payload.report?.findings || !Array.isArray(payload.report.findings)) {
    return NextResponse.json(
      {
        error: "Invalid ArmorClaw report. Expected JSON body: { report: { findings: [...] } }"
      },
      { status: 400 }
    );
  }

  const evaluation = await evaluateScanReport({
    report: payload.report,
    pullRequest: payload.pullRequest,
    environment: process.env.ARMORIQ_ENVIRONMENT ?? "api"
  });

  return NextResponse.json(evaluation, { status: evaluation.blocked ? 409 : 200 });
}
