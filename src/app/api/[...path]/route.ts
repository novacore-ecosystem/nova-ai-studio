import { proxyToBackend } from "@/shared/lib/server/api-proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export {
    proxyToBackend as GET,
    proxyToBackend as POST,
    proxyToBackend as PUT,
    proxyToBackend as PATCH,
    proxyToBackend as DELETE,
    proxyToBackend as HEAD,
    proxyToBackend as OPTIONS,
};
