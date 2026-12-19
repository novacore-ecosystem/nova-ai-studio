import { CLEAR_SESSION_COOKIE } from "@/shared/lib/server/session";

/** Clears the session cookie */
export async function POST(): Promise<Response> {
    const response = Response.json({ success: true, data: {} });
    response.headers.append("set-cookie", CLEAR_SESSION_COOKIE);
    return response;
}
