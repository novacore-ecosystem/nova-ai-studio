import { redirect } from "next/navigation";

import { LoginPage } from "@/features/auth";
import { getServerSession } from "@/shared/auth/server/get-server-session";
import { resolveAuthMode } from "@/shared/lib/env";

export const dynamic = "force-dynamic";

const DEMO_ACCOUNTS = [
    { username: "admin", label: "Admin (full access)" },
    { username: "editor", label: "Editor" },
    { username: "viewer", label: "Viewer (read only)" },
];

export default async function Page() {
    if (await getServerSession()) redirect("/");
    const demoAccounts = resolveAuthMode() === "mock" ? DEMO_ACCOUNTS : [];
    return <LoginPage demoAccounts={demoAccounts} />;
}
