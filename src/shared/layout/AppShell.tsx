"use client";

import { useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Building2, Database, Moon, Search, Sparkles, Sun } from "lucide-react";
import {
    AdminBreadcrumb,
    AdminHeader,
    AdminLayout,
    AdminPage,
    AdminSidebar,
    ApplicationSwitcher,
    CommandPalette,
    UserProfile,
    useAdminLayout,
    useCommandPalette,
    type ApplicationDefinition,
    type UserProfileMenuItem,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { authService } from "@/features/auth";
import { useSessionUser } from "@/shared/auth";
import { buildBreadcrumb, buildNavigation } from "@/shared/layout/navigation";
import { useSidebarPreferences } from "@/shared/layout/useSidebarPreferences";
import { useToast } from "@/shared/toast";
import { useThemeMode } from "@/shared/theme";
import { resetDb } from "@/services/mock/mock-db";

const APPLICATIONS: ApplicationDefinition[] = [
    {
        id: "ai-studio",
        name: "Nova AI Studio",
        shortName: "AI Studio",
        description: "Models, knowledge and contexts",
        icon: <Sparkles className="size-4" />,
        href: "/",
    },
    {
        id: "console",
        name: "Nova Console",
        shortName: "Console",
        description: "Platform administration",
        href: process.env.NEXT_PUBLIC_CONSOLE_URL ?? "http://localhost:3001",
    },
    {
        id: "wcm",
        name: "Nova WCM",
        shortName: "WCM",
        description: "Web content management",
        href: process.env.NEXT_PUBLIC_WCM_URL ?? "http://localhost:3002",
    },
];

function ShellLogo() {
    const { sidebarCollapsed } = useAdminLayout();
    return (
        <div className="flex items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Sparkles className="size-4" />
            </span>
            {sidebarCollapsed ? null : (
                <span className="truncate font-semibold text-sidebar-foreground">
                    Nova AI Studio
                </span>
            )}
        </div>
    );
}

interface SidebarProps {
    activeHref: string;
    menuItems: UserProfileMenuItem[];
    onLogout: () => void;
    preferences: ReturnType<typeof useSidebarPreferences>;
}

function ShellSidebar({
    activeHref,
    menuItems,
    onLogout,
    preferences,
}: SidebarProps) {
    const { sidebarCollapsed } = useAdminLayout();
    const user = useSessionUser();
    const groups = useMemo(() => buildNavigation(), []);
    return (
        <AdminSidebar
            groups={groups}
            activeHref={activeHref}
            permissions={user.permissions}
            collapsed={sidebarCollapsed}
            openGroupIds={preferences.openGroupIds}
            onGroupOpenChange={preferences.setGroupOpen}
            header={<ShellLogo />}
            footer={
                <UserProfile
                    variant={sidebarCollapsed ? "compact" : "full"}
                    user={{
                        name: user.name,
                        role: user.roles[0],
                        email: user.email,
                    }}
                    items={menuItems}
                    onLogout={onLogout}
                    logoutLabel="Sign out"
                    align="start"
                />
            }
        />
    );
}

interface AppShellProps {
    children: ReactNode;
    /** Slot for the notification bell, composed by the route layout */
    notifications?: ReactNode;
}

export function AppShell({ children, notifications }: AppShellProps) {
    const pathname = usePathname();
    const router = useRouter();
    const toast = useToast();
    const user = useSessionUser();
    const { theme, toggleTheme } = useThemeMode();
    const palette = useCommandPalette();
    const preferences = useSidebarPreferences();
    const [signingOut, setSigningOut] = useState(false);
    const groups = useMemo(() => buildNavigation(), []);

    const signOut = async () => {
        setSigningOut(true);
        try {
            await authService.logout();
        } finally {
            router.replace("/login");
            router.refresh();
        }
    };

    const resetDemoData = () => {
        resetDb();
        toast.info("Demo data reset", "Reloading the sample workspace");
        setTimeout(() => window.location.reload(), 600);
    };

    const menuItems: UserProfileMenuItem[] = [
        {
            key: "theme",
            label:
                theme === "dark"
                    ? "Switch to light theme"
                    : "Switch to dark theme",
            icon:
                theme === "dark" ? (
                    <Sun className="size-4" />
                ) : (
                    <Moon className="size-4" />
                ),
            onSelect: toggleTheme,
        },
        {
            key: "reset",
            label: "Reset demo data",
            icon: <Database className="size-4" />,
            onSelect: resetDemoData,
        },
    ];

    const openApplication = (application: ApplicationDefinition) => {
        if (application.id === "ai-studio") return;
        window.open(application.href, "_blank", "noopener");
    };

    const sidebar = (
        <ShellSidebar
            activeHref={pathname}
            menuItems={menuItems}
            onLogout={signOut}
            preferences={preferences}
        />
    );

    const header = (
        <AdminHeader
            applicationSwitcher={
                <ApplicationSwitcher
                    applications={APPLICATIONS}
                    currentId="ai-studio"
                    onSelect={openApplication}
                    label="NovaCore applications"
                />
            }
            breadcrumb={
                <div className="hidden min-w-0 md:block">
                    <AdminBreadcrumb items={buildBreadcrumb(pathname)} />
                </div>
            }
            notifications={notifications}
            themeToggle={
                <button
                    type="button"
                    aria-label="Toggle theme"
                    onClick={toggleTheme}
                    className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                    {theme === "dark" ? (
                        <Sun className="size-4" />
                    ) : (
                        <Moon className="size-4" />
                    )}
                </button>
            }
            userMenu={
                <UserProfile
                    variant="compact"
                    user={{
                        name: user.name,
                        role: user.roles[0],
                        email: user.email,
                    }}
                    items={menuItems}
                    onLogout={signOut}
                    logoutLabel="Sign out"
                    loading={signingOut}
                />
            }
        >
            <button
                type="button"
                onClick={() => palette.setOpen(true)}
                className="hidden w-full max-w-sm items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent lg:flex"
            >
                <Search className="size-4 shrink-0" />
                <span className="flex-1 text-left">Search or jump to…</span>
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium">
                    Ctrl K
                </kbd>
            </button>
            <span className="ml-auto hidden items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground xl:inline-flex">
                <Building2 className="size-3.5" />
                {user.tenant.name}
            </span>
        </AdminHeader>
    );

    return (
        <AdminLayout
            sidebar={sidebar}
            topbar={header}
            collapsed={preferences.collapsed}
            onCollapsedChange={preferences.setCollapsed}
        >
            <CommandPalette
                open={palette.open}
                onOpenChange={palette.setOpen}
                navigationGroups={groups}
                permissions={user.permissions}
                onNavigate={item => item.href && router.push(item.href)}
                actions={[
                    {
                        id: "toggle-theme",
                        label: "Toggle theme",
                        onSelect: toggleTheme,
                    },
                ]}
            />
            <AdminPage className="mx-auto w-full max-w-[1600px]">
                {children}
            </AdminPage>
        </AdminLayout>
    );
}
