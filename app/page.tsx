export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(244,179,80,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.16),_transparent_26%),linear-gradient(180deg,_#081117_0%,_#0d1b22_55%,_#10232c_100%)] text-stone-100">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 md:px-10 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/6 p-8 shadow-2xl shadow-black/20 backdrop-blur">
            <p className="font-mono text-sm uppercase tracking-[0.35em] text-amber-200/80">Secure by Default / ArmorGate CI</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight text-white md:text-6xl">
              Security review that feels invisible to developers and unforgiving to risk.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-300 md:text-lg">
              ArmorGate CI combines ArmorClaw scanning, policy enforcement, intent verification, audit logging,
              and auto-remediation suggestions into a pull-request workflow that blocks dangerous code before merge.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <MetricCard label="Scanner" value="ArmorClaw" tone="neutral" />
              <MetricCard label="Policy" value="ArmorIQ" tone="safe" />
              <MetricCard label="Mode" value="Real CI" tone="neutral" />
            </div>
          </div>

          <div className="rounded-[2rem] border border-amber-300/20 bg-stone-950/50 p-6 shadow-2xl shadow-black/30">
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-amber-200/80">Pull Request Context</p>
            <div className="mt-4 space-y-4 text-sm text-stone-300">
              <InfoRow label="Repository" value="Resolved from GitHub Actions" />
              <InfoRow label="PR" value="Resolved from pull_request event" />
              <InfoRow label="Branch" value="Resolved from GitHub refs" />
              <InfoRow label="Actor" value="Resolved from GitHub actor" />
            </div>
            <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-stone-400">Auto-remediation</p>
              <p className="mt-3 text-lg font-semibold text-white">Generated from real ArmorClaw findings</p>
              <p className="mt-2 text-sm leading-6 text-stone-300">
                Suggestions are emitted as patch-ready snippets so the developer can fix issues without leaving the PR.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-[2rem] border border-white/10 bg-stone-950/45 p-6">
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-emerald-200/80">Pipeline Timeline</p>
            <div className="mt-6 space-y-4">
              <TimelineStep title="ArmorClaw Scan" status="complete" body="The real ArmorClaw CLI scans the repository and writes JSON findings for secrets, misconfigurations, and CVEs." />
              <TimelineStep title="Policy Enforcement" status="complete" body="ArmorIQ receives the scan plan, issues an intent token, and ArmorGate blocks critical findings before merge." />
              <TimelineStep title="Intent Verification" status="pending" body="Medium-risk findings create an ArmorIQ-backed attestation flow for developer intent verification." />
              <TimelineStep title="Audit Logging" status="complete" body="Scan, policy, intent, and remediation events are captured through ArmorIQ for compliance evidence." />
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6">
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-sky-200/80">Real Integration Checklist</p>
            <div className="mt-6 space-y-4">
              <ChecklistItem title="Install ArmorClaw" body="Set ARMORCLAW_COMMAND to your real scanner command and keep the {output} placeholder." />
              <ChecklistItem title="Connect ArmorIQ" body="Provide ARMORIQ_API_KEY, ARMORIQ_USER_ID, ARMORIQ_AGENT_ID, and endpoint variables." />
              <ChecklistItem title="Open a Pull Request" body="GitHub Actions runs the scanner, evaluates policy, posts the PR comment, uploads artifacts, and blocks if required." />
            </div>
          </section>
        </div>

        <section className="rounded-[2rem] border border-white/10 bg-stone-950/55 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.35em] text-stone-400">PR Comment Preview</p>
              <h2 className="mt-2 text-2xl font-bold text-white">What the developer sees in GitHub</h2>
            </div>
            <a
              className="rounded-full border border-amber-300/40 bg-amber-300/10 px-4 py-2 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/20"
              href="/api/scans/evaluate"
            >
              Evaluation API
            </a>
          </div>
          <pre className="mt-6 overflow-x-auto rounded-3xl border border-white/10 bg-[#071015] p-5 text-sm leading-6 text-stone-200">
            {[
              "POST /api/scans/evaluate",
              "",
              "Body:",
              "{",
              "  \"report\": {",
              "    \"generatedAt\": \"...\",",
              "    \"repository\": \"your-org/your-repo\",",
              "    \"branch\": \"feature/security-test\",",
              "    \"findings\": []",
              "  },",
              "  \"pullRequest\": {",
              "    \"repository\": \"your-org/your-repo\",",
              "    \"number\": 42,",
              "    \"title\": \"PR title\",",
              "    \"author\": \"github-user\",",
              "    \"headBranch\": \"feature/security-test\",",
              "    \"baseBranch\": \"main\"",
              "  }",
              "}"
            ].join("\n")}
          </pre>
        </section>
      </section>
    </main>
  );
}

function ChecklistItem({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-stone-950/45 p-4">
      <p className="text-lg font-semibold text-white">{title}</p>
      <p className="mt-3 text-sm leading-6 text-stone-300">{body}</p>
    </article>
  );
}

function MetricCard({
  label,
  value,
  tone
}: {
  label: string;
  value: string;
  tone: "safe" | "danger" | "neutral";
}) {
  return (
    <div className={`rounded-3xl border p-4 ${tone === "danger" ? "border-red-300/30 bg-red-400/10" : ""} ${tone === "safe" ? "border-emerald-300/30 bg-emerald-400/10" : ""} ${tone === "neutral" ? "border-white/10 bg-white/5" : ""}`}>
      <p className="text-xs uppercase tracking-[0.28em] text-stone-400">{label}</p>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/8 pb-3">
      <span className="text-stone-500">{label}</span>
      <span className="max-w-[60%] text-right text-stone-100">{value}</span>
    </div>
  );
}

function TimelineStep({
  title,
  body,
  status
}: {
  title: string;
  body: string;
  status: "complete" | "blocked" | "pending" | "idle";
}) {
  return (
    <div className="flex gap-4">
      <div className={`mt-1 h-3 w-3 rounded-full ${status === "complete" ? "bg-emerald-300" : ""} ${status === "blocked" ? "bg-red-300" : ""} ${status === "pending" ? "bg-amber-300" : ""} ${status === "idle" ? "bg-stone-600" : ""}`} />
      <div>
        <p className="text-lg font-semibold text-white">{title}</p>
        <p className="mt-1 text-sm leading-6 text-stone-300">{body}</p>
      </div>
    </div>
  );
}
