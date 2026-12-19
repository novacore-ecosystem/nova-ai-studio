import { redirect } from "next/navigation";

import { ActivityBell } from "@/features/activity";
import { SessionProvider } from "@/shared/auth";
import { getServerSession } from "@/shared/auth/server/get-server-session";
import { AppShell } from "@/shared/layout";

export const dynamic = "force-dynamic";

/** Resolves the session on the server; guests never see the workspace */
export default async function WorkspaceLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getServerSession();
    if (!user) redirect("/login");

    return (
        <SessionProvider user={user}>
            <AppShell notifications={<ActivityBell />}>{children}</AppShell>
        </SessionProvider>
    );
}
