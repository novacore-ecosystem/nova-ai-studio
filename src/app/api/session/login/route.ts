import { type NextRequest } from "next/server";

import {
    encodeMockSession,
    mockLogin,
} from "@/shared/auth/server/mock-auth.adapter";
import { tenancyLogin } from "@/shared/auth/server/tenancy-auth.adapter";
import { resolveAuthMode } from "@/shared/lib/env";
import { sessionCookie } from "@/shared/lib/server/session";

interface LoginBody {
    username?: string;
    password?: string;
}

const failure = (message: string, status: number) =>
    Response.json({ success: false, message }, { status });

/** Signs in and stores the session in an httpOnly cookie; no token reaches the browser */
export async function POST(request: NextRequest): Promise<Response> {
    const body = (await request.json().catch(() => null)) as LoginBody | null;
    const username = body?.username ?? "";
    const password = body?.password ?? "";
    if (!username || !password)
        return failure("Enter username and password", 400);

    if (resolveAuthMode() === "mock") {
        const user = mockLogin(username, password);
        if (!user) return failure("Unknown demo account", 401);
        const response = Response.json({ success: true, data: {} });
        response.headers.append(
            "set-cookie",
            sessionCookie(encodeMockSession(user), Date.now() + 8 * 3600_000));
        return response;
    }

    const result = await tenancyLogin(username, password);
    if ("error" in result) return failure(result.error, result.status);
    const response = Response.json({ success: true, data: {} });
    response.headers.append(
        "set-cookie",
        sessionCookie(result.token, result.expiresAt));
    return response;
}
