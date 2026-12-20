import type { AuthMode } from "@/shared/auth/session.types";

const DEV_GATEWAY_ORIGIN = "http://localhost:5000";

/** Gateway origin from the server-only `API_BASE_URL`; empty when unset in production */
export function serverApiOrigin(): string {
  const configured = process.env.API_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  return process.env.NODE_ENV === "production" ? "" : DEV_GATEWAY_ORIGIN;
}

/**
 * Mock authentication is only possible outside production, so a production
 * build can never accept a mock login even when the variable is set
 */
export function resolveAuthMode(): AuthMode {
  const wanted = process.env.AUTH_MODE?.trim().toLowerCase();
  if (process.env.NODE_ENV === "production") return "accounts";

  // "tenancy" is the old name of the real mode and still accepted
  return wanted === "accounts" || wanted === "tenancy" ? "accounts" : "mock";
}

export const serverEnv = {
  tenantClientKey: () => process.env.TENANT_CLIENT_KEY ?? "",
  appCode: () => process.env.APP_CODE ?? "",
};
