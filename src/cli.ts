import { readFileSync } from "node:fs";
import { T3N_ENV } from "./config.js";
import { inspectPromptForLeaks, sanitizeTelemetry } from "./guardrails.js";
import {
  buildSecretSeedSpec,
  connectT3nSession,
  getLiveTrustAnchor,
} from "./t3-runtime.js";

function loadApiKey(): string {
  if (process.env.T3N_API_KEY) {
    return process.env.T3N_API_KEY;
  }
  const path = process.env.WALLETS_JSON_PATH;
  if (!path) {
    throw new Error("Set T3N_API_KEY or WALLETS_JSON_PATH");
  }
  const raw = JSON.parse(readFileSync(path, "utf-8")) as {
    evm?: { private_key?: string };
  };
  const pk = raw?.evm?.private_key;
  if (!pk) throw new Error("Missing evm.private_key in WALLETS_JSON_PATH");
  return pk;
}

async function main() {
  const [cmd = "trust-anchor", ...args] = process.argv.slice(2);

  if (cmd === "trust-anchor") {
    const res = await getLiveTrustAnchor(T3N_ENV);
    console.log(JSON.stringify({ env: res.env, trustAnchorResolved: Boolean(res.anchor) }, null, 2));
    return;
  }

  if (cmd === "guard-check") {
    const prompt =
      args[0] ?? "Pay contractor using {{vendor.iban}} and {{vendor.tax_id}}";
    const egressUrl = args[1] ?? "https://api.wise.com/v1/transfers";
    const report = inspectPromptForLeaks({ prompt, egressUrl });
    console.log(sanitizeTelemetry(report));
    return;
  }

  if (cmd === "whoami") {
    const key = loadApiKey();
    const session = await connectT3nSession(key, T3N_ENV);
    console.log(
      JSON.stringify(
        {
          env: session.env,
          did: session.did,
          authenticated: session.authenticated,
          secretSeedSpec: buildSecretSeedSpec({
            tenantDid: session.did,
            secretKey: "vendor_iban",
          }),
        },
        null,
        2
      )
    );
    return;
  }

  throw new Error(`Unknown command: ${cmd}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
