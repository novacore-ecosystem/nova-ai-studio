import type { SessionUser } from "@/shared/auth/session.types";
import { serverApiOrigin, serverEnv } from "@/shared/lib/env";
import { tokenExpiry } from "@/shared/lib/server/session";

interface LoginEnvelope {
    success?: boolean;
    message?: string;
    data?: { accessToken?: string };
}

export interface TenancyLoginResult {
    token: string;
    expiresAt: number | null;
}

/**
 * Real login through the tenancy service, same exchange the other apps use.
 * Not verified against a running backend in the prototype phase
 */
export async function tenancyLogin(
    username: string,
    password: string): Promise<TenancyLoginResult | { error: string; status: number }> {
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
        upstream = await fetch(
            `${origin}/api/tenancy/auth/login`,
            {
                method: "POST",
                headers,
                body: JSON.stringify({ username, password }),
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

interface TokenClaims {
    sub?: string;
    name?: string;
    email?: string;
    tenant_id?: string;
    tenant_name?: string;
    role?: string | string[];
    permission?: string | string[];
    permissions?: string | string[];
}

const asList = (value: string | string[] | undefined) =>
    value === undefined ? [] : Array.isArray(value) ? value : [value];

/** Best-effort identity from token claims; the backend has no /me yet */
export function userFromToken(token: string): SessionUser | null {
    const payload = token.split(".")[1];
    if (!payload) return null;
    try {
        const claims = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8"),
        ) as TokenClaims;
        return {
            id: claims.sub ?? "unknown",
            name: claims.name ?? claims.email ?? "User",
            email: claims.email ?? "",
            roles: asList(claims.role),
            permissions: [
                ...asList(claims.permission),
                ...asList(claims.permissions),
            ],
            tenant: {
                id: claims.tenant_id ?? "",
                name: claims.tenant_name ?? "Tenant",
            },
        };
    } catch {
        return null;
    }
}
