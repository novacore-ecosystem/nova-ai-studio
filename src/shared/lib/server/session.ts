/** Cookie holding the session; httpOnly, so only server code reads it */
export const SESSION_COOKIE = "NovaAiSession";

/** Reads the `exp` claim (ms epoch) without verifying; the gateway verifies */
export function tokenExpiry(token: string): number | null {
    const payload = token.split(".")[1];
    if (!payload) return null;
    try {
        const json = Buffer.from(
            payload.replace(/-/g, "+").replace(/_/g, "/"),
            "base64").toString("utf8");
        const exp = (JSON.parse(json) as { exp?: number }).exp;
        return typeof exp === "number" ? exp * 1000 : null;
    } catch {
        return null;
    }
}

export function sessionCookie(value: string, expiresAt: number | null): string {
    return [
        `${SESSION_COOKIE}=${value}`,
        "Path=/",
        "HttpOnly",
        "SameSite=Lax",
        process.env.NODE_ENV === "production" ? "Secure" : "",
        expiresAt ? `Expires=${new Date(expiresAt).toUTCString()}` : "",
    ]
        .filter(Boolean)
        .join("; ");
}

export const CLEAR_SESSION_COOKIE = `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
