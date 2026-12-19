export interface SessionUser {
    id: string;
    name: string;
    email: string;
    roles: string[];
    permissions: string[];
    tenant: { id: string; name: string };
}

/** How the server authenticates; `mock` is refused in production builds */
export type AuthMode = "mock" | "tenancy";
