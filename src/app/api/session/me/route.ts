import { getServerSession } from "@/shared/auth/server/get-server-session";

/** Session probe: the user while the cookie is valid, 401 otherwise */
export async function GET(): Promise<Response> {
    const user = await getServerSession();
    if (!user) return Response.json({ success: false }, { status: 401 });
    return Response.json({ success: true, data: user });
}
