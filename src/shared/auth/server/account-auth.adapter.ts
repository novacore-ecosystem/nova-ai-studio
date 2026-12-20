import type { SessionUser } from "@/shared/auth/session.types";
import { serverApiOrigin, serverEnv } from "@/shared/lib/env";
import { tokenExpiry } from "@/shared/lib/server/session";

interface LoginEnvelope {
  success?: boolean;
  message?: string;
  data?: { accessToken?: string };
}

export interface AccountLoginResult {
  token: string;
  expiresAt: number | null;
}

/**
 * Real login through the account service, the one sign-in of the suite.
 * Not verified against a running backend in the prototype phase
 */
export async function accountLogin(
  username: string,
  password: string,
): Promise<AccountLoginResult | { error: string; status: number }> {
  const origin = serverApiOrigin();
  if (!origin) return { error: "API proxy is not configured", status: 500 };

  const headers: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json",
  };
  const clientKey = serverEnv.tenantClientKey();
  const appCode = serverEnv.appCode();
  if (clientKey) headers["x-tenant-client-key"] = clientKey;
  if (appCode) headers["x-app-key"] = appCode;

  let upstream: Response;
  try {
    upstream = await fetch(`${origin}/api/accounts/auth/login`, {
      method: "POST",
      headers,
      body: JSON.stringify({ identifier: username, password }),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return { error: "Backend is unreachable", status: 502 };
  }

  const envelope = (await upstream
    .json()
    .catch(() => null)) as LoginEnvelope | null;
  const token = envelope?.data?.accessToken;
  if (!upstream.ok || !token)
    return {
      error: envelope?.message ?? "Sign in failed",
      status: upstream.ok ? 401 : upstream.status,
    };
  return { token, expiresAt: tokenExpiry(token) };
}

const SOAP = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims";

type ClaimValue = string | string[] | undefined;

type TokenClaims = Record<string, ClaimValue>;

const asList = (value: ClaimValue) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

/** First claim present under any of the names the account service may use */
const first = (claims: TokenClaims, ...names: string[]) => {
  for (const name of names) {
    const [value] = asList(claims[name]);
    if (value) return value;
  }
  return undefined;
};

/** Best-effort identity from token claims; the backend has no /me yet */
export function userFromToken(token: string): SessionUser | null {
  const payload = token.split(".")[1];
  if (!payload) return null;

  try {
    const claims = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as TokenClaims;
    const email = first(claims, "email", `${SOAP}/emailaddress`);
    return {
      id: first(claims, "sub", "nameid", `${SOAP}/nameidentifier`) ?? "unknown",
      name:
        first(claims, "name", "unique_name", `${SOAP}/name`) ?? email ?? "User",
      email: email ?? "",
      roles: asList(claims.role),
      permissions: [
        ...asList(claims.permission),
        ...asList(claims.permissions),
      ],
      tenant: {
        id: first(claims, "tenant_id") ?? "",
        name: first(claims, "tenant_name") ?? "Tenant",
      },
    };
  } catch {
    return null;
  }
}
