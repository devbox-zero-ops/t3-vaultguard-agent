import { maskKeyMaterial, redactSecretsFromJson } from "@terminal3/t3n-sdk";
import { ALLOWLISTED_ENCLAVE_HOSTS } from "./config.js";

export interface GuardrailFinding {
  category: string;
  matchPreview: string;
}

export interface GuardrailReport {
  allowed: boolean;
  findings: GuardrailFinding[];
  placeholdersUsed: string[];
  egressHost: string | null;
  egressAllowed: boolean;
}

const RAW_SECRET_RULES: Array<{ category: string; regex: RegExp }> = [
  { category: "IBAN", regex: /\b[A-Z]{2}\d{2}[A-Z0-9]{11,28}\b/g },
  { category: "US_SSN", regex: /\b\d{3}-\d{2}-\d{4}\b/g },
  { category: "BEARER_OR_API_KEY", regex: /\b(?:sk_live_|sk_test_|ghp_|Bearer\s+[A-Za-z0-9._-]{12,})[A-Za-z0-9._-]*/g },
  { category: "EVM_PRIVATE_KEY", regex: /\b(?:0x)?[a-fA-F0-9]{64}\b/g },
];

const PLACEHOLDER_RE = /\{\{[a-zA-Z0-9_.]+\}\}/g;

export function inspectPromptForLeaks(params: {
  prompt: string;
  egressUrl?: string;
}): GuardrailReport {
  const findings: GuardrailFinding[] = [];
  for (const rule of RAW_SECRET_RULES) {
    const matches = params.prompt.match(rule.regex);
    if (matches) {
      for (const m of matches) {
        findings.push({
          category: rule.category,
          matchPreview: maskKeyMaterial(m),
        });
      }
    }
  }

  const placeholdersUsed = Array.from(
    new Set(params.prompt.match(PLACEHOLDER_RE) ?? [])
  );

  let egressHost: string | null = null;
  let egressAllowed = true;
  if (params.egressUrl) {
    try {
      const parsed = new URL(params.egressUrl);
      egressHost = parsed.hostname;
      egressAllowed = (ALLOWLISTED_ENCLAVE_HOSTS as readonly string[]).includes(
        egressHost
      );
    } catch {
      egressHost = "INVALID_URL";
      egressAllowed = false;
    }
  }

  return {
    allowed: findings.length === 0 && egressAllowed,
    findings,
    placeholdersUsed,
    egressHost,
    egressAllowed,
  };
}

export function sanitizeTelemetry(payload: unknown): string {
  return redactSecretsFromJson(JSON.stringify(payload));
}
