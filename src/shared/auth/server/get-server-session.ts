import { cookies } from "next/headers";

import type { SessionUser } from "@/shared/auth/session.types";
import { decodeMockSession } from "@/shared/auth/server/mock-auth.adapter";
import { userFromToken } from "@/shared/auth/server/tenancy-auth.adapter";
import { resolveAuthMode } from "@/shared/lib/env";
import { SESSION_COOKIE, tokenExpiry } from "@/shared/lib/server/session";

/** Current user from the httpOnly cookie, or null for a guest */
export async function getServerSession(): Promise<SessionUser | null> {
    const value = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!value) return null;

    if (resolveAuthMode() === "mock") return decodeMockSession(value);

    const expiry = tokenExpiry(value);
    if (expiry === null || expiry <= Date.now()) return null;
    return userFromToken(value);
}
