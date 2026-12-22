"use client";

import { useMemo, type ReactNode } from "react";
import { Building2, Database, Moon, Search, Sun } from "lucide-react";
import {
  AdminBreadcrumb,
  AdminHeader,
  AdminLayout,
  AdminPage,
  AdminSidebar,
  ApplicationSwitcher,
  CommandPalette,
  LocaleSwitcher,
  UserProfile,
  useAdminLayout,
  type ApplicationDefinition,
  type UserProfileMenuItem,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useSessionUser } from "@/shared/auth";
import { APP } from "@/shared/layout/app-config";
import { SUITE_APPS } from "@/shared/layout/suite-apps";
import { buildNavigation } from "@/shared/layout/navigation";
import { useSidebarPreferences } from "@/shared/layout/useSidebarPreferences";
import { useT } from "@/shared/i18n";

import { useAppShell } from "./useAppShell";

function ShellLogo() {
  const { sidebarCollapsed } = useAdminLayout();
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <APP.Icon className="size-4" />
      </span>
      {sidebarCollapsed ? null : (
        <span className="truncate font-semibold text-sidebar-foreground">
          {APP.name}
        </span>
      )}
    </div>
  );
}

/** Brand slot of the sidebar: the app mark and the switch to other apps */
function ShellBrand({
  onSelect,
}: {
  onSelect: (application: ApplicationDefinition) => void;
}) {
  const t = useT();
  const { sidebarCollapsed } = useAdminLayout();
  if (sidebarCollapsed) return <ShellLogo />;

  return (
    <ApplicationSwitcher
      applications={SUITE_APPS.map(app => ({
        ...app,
        description: t(`suite.${app.id}`),
      }))}
      currentId={APP.id}
      onSelect={onSelect}
      label={t("shell.appSwitcher")}
      className="-ml-1.5 text-sidebar-foreground hover:bg-sidebar-accent"
    />
  );
}

function ShellLocaleSwitcher() {
  return <LocaleSwitcher />;
}

interface SidebarProps {
  activeHref: string;
  menuItems: UserProfileMenuItem[];
  onLogout: () => void;
  onSelectApp: (application: ApplicationDefinition) => void;
  preferences: ReturnType<typeof useSidebarPreferences>;
}

function ShellSidebar({
  activeHref,
  menuItems,
  onLogout,
  onSelectApp,
  preferences,
}: SidebarProps) {
  const t = useT();
  const { sidebarCollapsed } = useAdminLayout();
  const user = useSessionUser();
  const groups = useMemo(() => buildNavigation(t), [t]);
  return (
    <AdminSidebar
      groups={groups}
      activeHref={activeHref}
      permissions={user.permissions}
      collapsed={sidebarCollapsed}
      openGroupIds={preferences.openGroupIds}
      onGroupOpenChange={preferences.setGroupOpen}
      header={<ShellBrand onSelect={onSelectApp} />}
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
          logoutLabel={t("shell.signOut")}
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
  const t = useT();
  const {
    pathname,
    user,
    isDark,
    toggleTheme,
    palette,
    preferences,
    signingOut,
    groups,
    breadcrumbItems,
    signOut,
    resetDemoData,
    openApplication,
    navigateTo,
  } = useAppShell();

  const menuItems: UserProfileMenuItem[] = [
    {
      key: "theme",
      label: isDark ? t("shell.lightTheme") : t("shell.darkTheme"),
      icon: isDark ? <Sun className="size-4" /> : <Moon className="size-4" />,
      onSelect: toggleTheme,
    },
    {
      key: "reset",
      label: t("shell.resetDemo"),
      icon: <Database className="size-4" />,
      onSelect: resetDemoData,
    },
  ];

  const sidebar = (
    <ShellSidebar
      activeHref={pathname}
      menuItems={menuItems}
      onLogout={signOut}
      onSelectApp={openApplication}
      preferences={preferences}
    />
  );

  const header = (
    <AdminHeader
      localeSwitcher={<ShellLocaleSwitcher />}
      breadcrumb={
        <div className="hidden min-w-0 md:block">
          <AdminBreadcrumb items={breadcrumbItems} />
        </div>
      }
      notifications={notifications}
      themeToggle={
        <button
          type="button"
          aria-label={t("shell.toggleTheme")}
          onClick={toggleTheme}
          className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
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
          logoutLabel={t("shell.signOut")}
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
        <span className="flex-1 text-left">{t("shell.searchPlaceholder")}</span>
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
        onNavigate={item => navigateTo(item.href)}
        actions={[
          {
            id: "toggle-theme",
            label: t("shell.toggleTheme"),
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
