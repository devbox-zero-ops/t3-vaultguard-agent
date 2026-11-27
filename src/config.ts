import type { Environment } from "@terminal3/t3n-sdk";

export const T3N_ENV: Environment =
  (process.env.T3N_ENV as Environment) || "testnet";

export const VERIFIED_USER_DID =
  "did:t3n:85d8f779e6f95d95833e9d02b096937db19f2cc5" as const;

export const ALLOWLISTED_ENCLAVE_HOSTS = [
  "api.stripe.com",
  "api.wise.com",
  "api.textilecredit.com",
  "api.github.com",
] as const;

export const APPROVED_PLACEHOLDERS = [
  "{{vendor.iban}}",
  "{{vendor.tax_id}}",
  "{{vendor.legal_name}}",
  "{{api.payout_key}}",
  "{{user.passport_no}}",
] as const;
