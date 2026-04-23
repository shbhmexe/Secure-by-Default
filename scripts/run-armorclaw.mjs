import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { spawn } from "node:child_process";

function readArg(flag) {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const outputPath = readArg("--output") ?? "artifacts/armorclaw-report.json";
const defaultCommand = "armorclaw scan --format json --output {output}";
const configuredCommand = process.env.ARMORCLAW_COMMAND ?? defaultCommand;
const command = configuredCommand.replaceAll("{output}", outputPath);

await mkdir(dirname(outputPath), { recursive: true });

const child = spawn(command, {
  shell: true,
  stdio: "inherit",
  env: {
    ...process.env,
    ARMORCLAW_OUTPUT: outputPath
  }
});

const exitCode = await new Promise((resolveExitCode) => {
  child.on("close", resolveExitCode);
});

if (exitCode !== 0) {
  process.stderr.write(`ArmorClaw command failed with exit code ${exitCode}.\n`);
  process.exit(Number(exitCode));
}

if (!existsSync(resolve(outputPath))) {
  process.stderr.write(
    [
      `ArmorClaw completed, but no JSON report was found at ${outputPath}.`,
      "Set ARMORCLAW_COMMAND to the real scanner command and include the {output} placeholder.",
      "Example: ARMORCLAW_COMMAND=\"armorclaw scan --format json --output {output}\""
    ].join("\n")
  );
  process.exit(1);
}

process.stdout.write(`ArmorClaw report ready at ${outputPath}\n`);
