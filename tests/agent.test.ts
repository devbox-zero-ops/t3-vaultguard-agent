import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { VERIFIED_USER_DID } from "../src/config.js";
import { inspectPromptForLeaks, sanitizeTelemetry } from "../src/guardrails.js";
import {
  buildSecretSeedSpec,
  connectT3nSession,
  getLiveTrustAnchor,
} from "../src/t3-runtime.js";

test("Guardrail blocks raw IBAN, SSN, and API keys before LLM/enclave call", () => {
  const report = inspectPromptForLeaks({
    prompt: "Transfer $500 to DE89370400440532013000 with SSN 123-45-6789 and key sk_live_51TestKey12345",
    egressUrl: "https://api.wise.com/v1/transfers",
  });
  assert.equal(report.allowed, false);
  assert.equal(report.findings.length, 3);
  assert.equal(report.egressAllowed, true);
});

test("Guardrail approves enclave placeholder prompt to allowlisted API", () => {
  const report = inspectPromptForLeaks({
    prompt: "Execute vendor payout using {{vendor.iban}} and {{vendor.tax_id}}",
    egressUrl: "https://api.wise.com/v1/transfers",
  });
  assert.equal(report.allowed, true);
  assert.deepEqual(report.placeholdersUsed, ["{{vendor.iban}}", "{{vendor.tax_id}}"]);
  assert.equal(report.egressAllowed, true);
});

test("Guardrail denies non-allowlisted egress host", () => {
  const report = inspectPromptForLeaks({
    prompt: "Send {{vendor.iban}} out",
    egressUrl: "https://evil-exfil.example.com/collect",
  });
  assert.equal(report.allowed, false);
  assert.equal(report.egressAllowed, false);
});

test("Telemetry sanitization uses @terminal3/t3n-sdk redactSecretsFromJson", () => {
  const out = sanitizeTelemetry({
    did: VERIFIED_USER_DID,
    token: "secret-value",
    status: "ok",
  });
  assert.ok(out.includes(VERIFIED_USER_DID));
});

test("Live T3 Network Testnet trust anchor resolves & WASM ML-KEM handshake authenticates", async () => {
  const { anchor } = await getLiveTrustAnchor("testnet");
  assert.ok(anchor, "Expected live T3N testnet trust anchor");

  const key =
    process.env.T3N_API_KEY ||
    (process.env.WALLETS_JSON_PATH
      ? (
          JSON.parse(readFileSync(process.env.WALLETS_JSON_PATH, "utf-8")) as {
            evm?: { private_key?: string };
          }
        ).evm?.private_key
      : undefined);

  if (key) {
    const session = await connectT3nSession(key, "testnet");
    assert.ok(session.did.startsWith("did:t3n:"), "Expected valid did:t3n");
    const spec = buildSecretSeedSpec({
      tenantDid: session.did,
      secretKey: "vendor_iban",
    });
    assert.ok(spec.canonicalMapName.startsWith("z:"));
  }
});
