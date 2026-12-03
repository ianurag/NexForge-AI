import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { defaultSecuritySettings, type SecuritySettings } from "./types";

/**
 * Server-side security settings.
 *
 * On a normal server we persist to a JSON file next to the app so the login
 * route and the Admin UI share one source of truth.
 *
 * On a serverless platform (Netlify, Vercel, etc.) the bundle is read-only and
 * instances are ephemeral, so writes go to the OS temp directory. That keeps
 * the demo functional within a warm instance, but it is NOT durable:
 *
 *   - settings reset when the function cold-starts
 *   - different instances may briefly disagree
 *
 * A production deployment must move this into the configuration database
 * behind RBAC. The function signatures deliberately stay stable so only this
 * file changes when that happens.
 */
const IS_SERVERLESS =
  Boolean(process.env.NETLIFY) ||
  Boolean(process.env.VERCEL) ||
  Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);

function filePath() {
  if (IS_SERVERLESS) {
    return path.join(os.tmpdir(), "nexforge-security.json");
  }
  return path.join(process.cwd(), ".data", "security.json");
}

export async function readServerSecuritySettings(): Promise<SecuritySettings> {
  try {
    const raw = await fs.readFile(filePath(), "utf8");
    return {
      ...defaultSecuritySettings,
      ...(JSON.parse(raw) as Partial<SecuritySettings>),
    };
  } catch {
    return defaultSecuritySettings;
  }
}

export async function writeServerSecuritySettings(next: SecuritySettings) {
  const file = filePath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(next, null, 2), "utf8");
}
