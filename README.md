# T3 VaultGuard Agent — Terminal 3 Build+Scale Agent Micro Grant

Built for the **Terminal 3 Build+Scale Agent Micro Grant** on DoraHacks (`https://dorahacks.io/hackathon/t3-build-scale-grant/detail`).

- **Live Privacy & Telemetry Console**: https://devbox-zero-ops.github.io/t3-vaultguard-agent/
- **SDK**: `@terminal3/t3n-sdk@5.44.1` (WASM ML-KEM handshake + Trust Anchor verification + secret redaction)
- **Verified Testnet DID**: `did:t3n:85d8f779e6f95d95833e9d02b096937db19f2cc5`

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
