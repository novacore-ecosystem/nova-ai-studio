import {
    ALL_PERMISSIONS,
    Permissions,
} from "@/shared/authorization/permissions";
import type { SessionUser } from "@/shared/auth/session.types";

/**
 * DEVELOPMENT ONLY. Accepts a fixed set of demo accounts so the app runs
 * without an authentication backend. Never reachable in production builds
 * because `resolveAuthMode` refuses `mock` there.
 */
const TENANT = { id: "tenant-acme", name: "Acme Retail" };

const ACCOUNTS: Record<string, SessionUser> = {
    admin: {
        id: "usr-mina",
        name: "Mina Tran",
        email: "mina.tran@acme.test",
        roles: ["AI Admin"],
        permissions: ALL_PERMISSIONS,
        tenant: TENANT,
    },
    editor: {
        id: "usr-leo",
        name: "Leo Nguyen",
        email: "leo.nguyen@acme.test",
        roles: ["Content Editor"],
        permissions: [
            Permissions.Model.View,
            Permissions.Config.View,
            Permissions.Execute,
            Permissions.Context.View,
            Permissions.Context.Manage,
            Permissions.Package.View,
            Permissions.Marketplace.Browse,
        ],
        tenant: TENANT,
    },
    viewer: {
        id: "usr-ava",
        name: "Ava Pham",
        email: "ava.pham@acme.test",
        roles: ["Viewer"],
        permissions: [
            Permissions.Model.View,
            Permissions.Config.View,
            Permissions.Context.View,
            Permissions.Package.View,
            Permissions.Marketplace.Browse,
        ],
        tenant: TENANT,
    },
};

export const MOCK_ACCOUNT_NAMES = Object.keys(ACCOUNTS);

export function mockLogin(
    username: string,
    password: string): SessionUser | null {
    const account = ACCOUNTS[username.trim().toLowerCase()];
    // Demo accounts accept any non-empty password
    return account && password.length > 0 ? account : null;
}

/** Cookie payload of a mock session; unsigned on purpose, mock mode only */
export function encodeMockSession(user: SessionUser): string {
    return Buffer.from(JSON.stringify({ user }), "utf8").toString("base64url");
}

export function decodeMockSession(value: string): SessionUser | null {
    try {
        const parsed = JSON.parse(
            Buffer.from(value, "base64url").toString("utf8"),
        ) as {
            user?: SessionUser;
        };
        return parsed.user ?? null;
    } catch {
        return null;
    }
}
