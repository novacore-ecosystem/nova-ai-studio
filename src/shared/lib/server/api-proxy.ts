import { type NextRequest } from "next/server";

import { serverApiOrigin } from "@/shared/lib/env";
import { SESSION_COOKIE } from "@/shared/lib/server/session";

const UPSTREAM_TIMEOUT_MS = 60_000;

/** Allow-list, not deny-list: nothing else the browser (or an intermediary) sent reaches the backend. */
const FORWARDED_REQUEST_HEADERS = [
    "accept",
    "accept-language",
    "authorization",
    "content-type",
    "cookie",
    "if-match",
    "if-none-match",
    "user-agent",
    "x-app-key",
    "x-tenant-client-key",
];

/** `fetch` already decoded the body, so the upstream's encoding/length no longer describe what we send. */
const DROPPED_RESPONSE_HEADERS = new Set([
    "connection",
    "content-encoding",
    "content-length",
    "keep-alive",
    "transfer-encoding",
]);

/** Forwards `/api/*` to the same path on the configured backend; the destination never depends on request input. */
export async function proxyToBackend(request: NextRequest): Promise<Response> {
    const origin = serverApiOrigin();
    if (!origin)
        return Response.json(
            { success: false, message: "API proxy is not configured." },
            { status: 500 });

    const { pathname, search } = request.nextUrl;
    const headers = new Headers();
    for (const name of FORWARDED_REQUEST_HEADERS) {
        const value = request.headers.get(name);
        if (value !== null) headers.set(name, value);
    }

    const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
    if (sessionToken && !headers.has("authorization"))
        headers.set("authorization", `Bearer ${sessionToken}`);

    const hasBody = request.method !== "GET" && request.method !== "HEAD";

    let upstream: Response;
    try {
        upstream = await fetch(
            `${origin}${pathname}${search}`,
            {
                method: request.method,
                headers,
                body: hasBody ? request.body : undefined,
                // @ts-expect-error `duplex` is required by Node's fetch for streamed request bodies but missing from the DOM typings.
                duplex: hasBody ? "half" : undefined,
                redirect: "manual",
                cache: "no-store",
                signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
            });
    } catch (error) {
        console.error(
            `[api-proxy] fetch to ${origin}${pathname} failed`,
            error);
        return Response.json(
            { success: false, message: "Backend is unreachable." },
            { status: 502 });
    }

    const responseHeaders = new Headers();
    upstream.headers.forEach((value, name) => {
        if (name === "set-cookie" || DROPPED_RESPONSE_HEADERS.has(name)) return;
        responseHeaders.set(name, value);
    });
    for (const cookie of upstream.headers.getSetCookie())
        responseHeaders.append("set-cookie", cookie);

    return new Response(
        upstream.body,
        {
            status: upstream.status,
            statusText: upstream.statusText,
            headers: responseHeaders,
        });
}
