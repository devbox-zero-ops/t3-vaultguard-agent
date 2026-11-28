# T3 VaultGuard Agent — Terminal 3 Build+Scale Agent Micro Grant

Built for the **Terminal 3 Build+Scale Agent Micro Grant** on DoraHacks (`https://dorahacks.io/hackathon/t3-build-scale-grant/detail`).

- **Live Privacy & Telemetry Console**: https://devbox-zero-ops.github.io/t3-vaultguard-agent/
- **SDK**: `@terminal3/t3n-sdk@5.44.1` (WASM ML-KEM handshake + Trust Anchor verification + secret redaction + Org/Agent provisioning)
- **Live Verified Testnet DIDs (for Traction Attribution)**:
  - **Tenant DID**: `did:t3n:1f159ec4255cf1b8cf8c33af468c2446d973d944`
  - **Organisation DID (`VaultGuard Treasury Labs`)**: `did:t3n:00265853f4581e13f399a83a9bcabe67ac754e62`
  - **Provisioned Agent DID (`T3 VaultGuard Agent`)**: `did:t3n:16d9898884d08af7f61680d0f3b4cfe02b625092`
  - **Live Enclave ActivityLog Proof (`testnet`)**: `seq 402431` (`organisation-create-self`, `7a38febdcb76c2cf`), `seq 402432` (`org-profile-grant-ensure`, `ccecda40a4164734`), `seq 402433` (`tenant-self-admit-for-org`, `592f9aaf806f68b1`), `seq 402440` (`create-agent`, `0258ce54a2d62e96`) — verified live credit consumption (`20,000,000,000 -> 19,899,928,264`).

## What It Solves
AI agents automating contractor payouts, payroll, or compliance checks often leak raw IBANs, SSNs, or API keys into LLM prompts and logs. **T3 VaultGuard Agent** enforces Terminal 3's **separate thinking from execution** boundary:
1. `src/guardrails.ts` scans every outbound prompt/payload and **blocks raw IBANs, SSNs, API keys, and private keys** before any model call, enforcing enclave placeholders (`{{vendor.iban}}`, `{{vendor.tax_id}}`) and an explicit egress allowlist (`api.wise.com`, `api.stripe.com`, `api.textilecredit.com`, `api.github.com`).
2. `src/t3-runtime.ts` connects to the live Terminal 3 `testnet` enclave via `resolveTrustAnchor("testnet")`, `loadWasmComponent()`, `T3nClient.handshake()`, and `authenticate(createEthAuthInput(...))`, plus `buildSecretSeedSpec` for `z:<tid>:secrets` (`map-entry-set`).
3. `docs/index.html` provides an interactive **Enclave Placeholder & Secret-Leak Simulator**.

## Quick Reproduce
```bash
npm install
npm run build
npm test
npm run cli -- trust-anchor
npm run cli -- guard-check "Pay {{vendor.iban}}" "https://api.wise.com/v1/transfers"
```
