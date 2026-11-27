import {
  T3nClient,
  createEthAuthInput,
  eth_get_address,
  loadWasmComponent,
  metamask_sign,
  resolveTrustAnchor,
  setEnvironment,
  type Environment,
} from "@terminal3/t3n-sdk";
import { T3N_ENV } from "./config.js";

export async function getLiveTrustAnchor(env: Environment = T3N_ENV) {
  setEnvironment(env);
  const anchor = await resolveTrustAnchor(env);
  return { env, anchor };
}

export async function connectT3nSession(
  apiKeyHex: string,
  env: Environment = T3N_ENV
) {
  setEnvironment(env);
  const cleanHex = apiKeyHex.startsWith("0x") ? apiKeyHex.slice(2) : apiKeyHex;
  const wasmComponent = await loadWasmComponent();
  const trustAnchor = await resolveTrustAnchor(env);
  const address = eth_get_address(cleanHex);

  const client = new T3nClient({
    trustAnchor,
    wasmComponent,
    handlers: {
      EthSign: metamask_sign(address, undefined, cleanHex),
    },
  });

  const handshake = await client.handshake();
  const did = await client.authenticate(createEthAuthInput(address));

  return {
    env,
    did: did.value,
    sessionId: handshake.sessionId.value,
    authenticated: true,
    client,
  };
}

export function buildSecretSeedSpec(params: {
  tenantDid: string;
  secretKey: string;
}) {
  const tidHex = Buffer.from(params.tenantDid, "utf-8").toString("hex");
  return {
    rpcAction: "map-entry-set",
    canonicalMapName: `z:${tidHex}:secrets`,
    key: params.secretKey,
    enclavePlaceholder: `{{secrets.${params.secretKey}}}`,
  };
}
