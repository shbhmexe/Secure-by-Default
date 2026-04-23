<div align="center">
  <h1>🛡️ ArmorGate CI</h1>
  <p><strong>A Real-Service-First "Secure by Default" Prototype</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15.0-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5.2-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions&logoColor=white" alt="GitHub Actions" />
  </p>
</div>

<br />

**ArmorGate CI** is a comprehensive CI/CD pipeline integration that seamlessly blocks risky pull requests, verifies developer intent, logs audit evidence, and suggests remediation patches using real **ArmorIQ** policies and **ArmorClaw** scanning. 

---

## ✨ Key Features

- 🛑 **Pull Request Blocking**: Automatically halts risky PRs based on robust policies.
- 🔍 **ArmorClaw Integration**: First-class support for real ArmorClaw installations and scanner commands.
- 🧑‍💻 **Intent Verification**: Employs real intent-verification to ensure developers are knowingly making changes.
- 📊 **Audit Logging**: Keeps structured evidence logs using `@armoriq/sdk`.
- 🛠️ **Auto-Remediation**: Recommends immediate remediation patches directly on GitHub PRs.

---

## 🚀 Getting Started

### 1. Prerequisites

Make sure you have the following installed and configured before running the project:

- [Node.js](https://nodejs.org/) (`v22.x` or newer)
- **npm** (comes with Node)
- **Git**
- **ArmorIQ Account**: Platform account with a valid dashboard API key.
- **ArmorClaw**: Installed locally or available in your CI environment.
- *(Optional)* Slack webhook for real-time notifications.

**Install ArmorClaw** (One-command installer):
```bash
curl -fsSL https://armoriq.ai/install-armorclaw.sh | bash
```
> *If your generic scanner command is different, remember to set it through the `ARMORCLAW_COMMAND` environment variable.*

### 2. Install Dependencies

Clone the repository and install the project dependencies (which includes the real `@armoriq/sdk`):

```bash
git clone https://github.com/your-org/armorgate-ci.git
cd armorgate-ci
npm install
```

### 3. Environment Configuration

Copy the template environment file:

```bash
cp .env.example .env.local
```
*(On Windows PowerShell, use `Copy-Item .env.example .env.local`)*

Open `.env.local` and populate it with your specific details:

```env
ARMORIQ_API_KEY=ak_live_replace_me
ARMORIQ_ORG_ID=org_replace_me
ARMORIQ_USER_ID=your-user-id
ARMORIQ_AGENT_ID=armorgate-ci
ARMORIQ_CONTEXT_ID=default

# Endpoints
ARMORIQ_IAP_ENDPOINT=https://customer-iap.armoriq.ai
ARMORIQ_PROXY_ENDPOINT=https://customer-proxy.armoriq.ai
ARMORIQ_BACKEND_ENDPOINT=https://customer-api.armoriq.ai

ARMORIQ_ENV=production
ARMORIQ_ENVIRONMENT=local
ARMORCLAW_COMMAND=armorclaw scan --format json --output {output}
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/replace/me

# Mock GitHub Action Details for Local Runs
GITHUB_REPOSITORY=your-org/your-repo
GITHUB_PR_NUMBER=42
GITHUB_SHA=replace_with_commit_sha
GITHUB_ACTOR=your-github-username
GITHUB_HEAD_REF=feature/security-test
```
> **Important**: Keep `{output}` inside `ARMORCLAW_COMMAND`. ArmorGate will automatically replace it with `artifacts/armorclaw-report.json`.

---

## 🛡️ Usage & Testing

### Run the Frontend Dashboard

ArmorGate includes a sleek Next.js UI to visualize the integration flow and findings.

```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) inside your browser. 

### Run Local Security Flow 

You can simulate what happens in your CI pipeline directly on your machine:

```bash
npm run security:scan
```

**What this command does:**
1. Triggers an **ArmorClaw scan**.
2. Generates a JSON report at `artifacts/armorclaw-report.json`.
3. Pushes evidence to real **ArmorIQ policy evaluation**.
4. Triggers intent verification for medium findings.
5. Logs everything into ArmorIQ.
6. Generates PR patch markdowns.
7. Logs exactly what happened to `artifacts/armorgate-result.json`.

*If a `critical` severity finding is present, this command exits with a failure status just as it would on CI.*

### Introduce Test Issues

Want to make sure it catches vulnerabilities? Intentionally introduce fake examples on a test branch:

**1. Hardcoded Secret (Blocks PR & Auto-remediates)**
```ts
export const awsAccessKeyId = "AKIAIOSFODNN7EXAMPLE";
```

**2. Exposed Port (Requires Intent Verification)**
```yaml
services:
  api:
    ports:
      - "8080:8080"
```

**3. Vulnerable Dependency (Logs CVE & Notifies)**
```json
{
  "dependencies": {
    "lodash": "4.17.10"
  }
}
```

---

## ⚙️ CI/CD Integration (GitHub Actions)

ArmorGate provides a pre-configured workflow at `.github/workflows/armorgate-scan.yml`.

### Configure Actions Secrets & Variables

Head over to **Settings > Secrets and variables > Actions** in your GitHub repository and add the following:

**Secrets:**
- `ARMORIQ_API_KEY`
- `ARMORIQ_ORG_ID`
- `SLACK_WEBHOOK_URL`

**Variables:**
- `ARMORIQ_USER_ID`
- `ARMORIQ_AGENT_ID`
- `ARMORIQ_CONTEXT_ID`
- `ARMORIQ_IAP_ENDPOINT`
- `ARMORIQ_PROXY_ENDPOINT`
- `ARMORIQ_BACKEND_ENDPOINT`
- `ARMORCLAW_COMMAND` *(Recommendation: `armorclaw scan --format json --output {output}`)*

Upon pushing or opening a PR, the workflow will automatically execute ArmorClaw, enforce policies via ArmorIQ, post a rich Markdown comment on the PR, and block merges if criteria are met!

---

## 📁 Artifacts & Verifications

Both local operations and CI runs will generate tracking artifacts under `artifacts/`:
- 📄 `armorclaw-report.json`: Direct output format from ArmorClaw.
- 📝 `armorgate-result.json`: The summarized policy decisions and verification states.
- 💬 `pr-comment.md`: Formatting that is posted into PRs.

---

## 🏗️ Project Architecture Overview

```text
armorgate-ci/
├── .github/workflows/       # GitHub Actions integration
├── app/                     # Next.js interactive frontend UI
├── lib/                     # Core ArmorGate Engine & Logic
│   ├── armorgate-engine.ts  # Rules engine orchestration
│   ├── armoriq-client.ts    # ArmorIQ real SDK abstraction
│   ├── auto-remediation.ts  # PR review code patching logic
│   └── pr-comment.ts        # Dynamic GitHub Markdown generation
├── scripts/                 # CLI node runner scripts
└── ... (standard Next.js configs)
```

## 🔧 Internal Integration Code Notes

The engine utilizes a custom bridge inside `lib/armoriq-client.ts`. The installed SDK exposes `ArmorIQClient` (while some systems refer to it as `ArmorIQ`). The class abstraction seamlessly resolves this difference and triggers necessary operations (Plan evaluations, Developer intent queries, Audit logging) efficiently.

If your ArmorIQ instance has dedicated endpoints for audit or telemetry, refer directly to `lib/armoriq-client.ts` to adjust logic cleanly in one place.

<br />

<div align="center">
  <sub>Built securely with ❤️ by the ArmorGate team.</sub>
</div>
