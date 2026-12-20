import {
  Activity,
  BarChart3,
  FolderTree,
  LayoutDashboard,
  Layers,
  PackageOpen,
  Route,
  Settings2,
  Store,
  TestTube2,
  GitPullRequest,
} from "lucide-react";
import type { Translator } from "@novacore-ecosystem/frontend-foundation";
import type { NavigationGroup } from "@novacore-ecosystem/frontend-next-shadcn";

import { Permissions } from "@/shared/authorization/permissions";

/**
 * Group ids are storage keys for the open or closed state; renaming one
 * resets what users saved
 */
export function buildNavigation(t: Translator): NavigationGroup[] {
  return [
    {
      id: "root",
      items: [
        {
          id: "overview",
          label: t("shell.nav.overview"),
          href: "/",
          icon: <LayoutDashboard className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "ai",
      title: t("shell.nav.aiConfiguration"),
      collapsible: true,
      items: [
        {
          id: "ai-configuration",
          label: t("shell.nav.providers"),
          href: "/ai/configuration",
          permission: Permissions.Config.View,
          icon: <Settings2 className="h-4 w-4" />,
        },
        {
          id: "ai-routing",
          label: t("shell.nav.routing"),
          href: "/ai/routing",
          permission: Permissions.Config.View,
          icon: <Route className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "knowledge",
      title: t("shell.nav.knowledge"),
      collapsible: true,
      items: [
        {
          id: "knowledge-hub",
          label: t("shell.nav.knowledgeHub"),
          href: "/knowledge",
          permission: Permissions.Context.View,
          icon: <FolderTree className="h-4 w-4" />,
        },
        {
          id: "context-studio",
          label: t("shell.nav.contextStudio"),
          href: "/contexts",
          permission: Permissions.Context.View,
          icon: <Layers className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "marketplace",
      title: t("shell.nav.marketplace"),
      collapsible: true,
      items: [
        {
          id: "marketplace-explore",
          label: t("shell.nav.explore"),
          href: "/marketplace",
          permission: Permissions.Marketplace.Browse,
          icon: <Store className="h-4 w-4" />,
        },
        {
          id: "marketplace-packages",
          label: t("shell.nav.myPackages"),
          href: "/marketplace/my-packages",
          permission: Permissions.Package.View,
          icon: <PackageOpen className="h-4 w-4" />,
        },
        {
          id: "marketplace-requests",
          label: t("shell.nav.requests"),
          href: "/marketplace/requests",
          permission: Permissions.Marketplace.Browse,
          icon: <GitPullRequest className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "insights",
      title: t("shell.nav.insights"),
      collapsible: true,
      items: [
        {
          id: "playground",
          label: t("shell.nav.playground"),
          href: "/playground",
          permission: Permissions.Context.View,
          icon: <TestTube2 className="h-4 w-4" />,
        },
        {
          id: "usage",
          label: t("shell.nav.usage"),
          href: "/usage",
          permission: Permissions.Config.View,
          icon: <BarChart3 className="h-4 w-4" />,
        },
        {
          id: "activity",
          label: t("shell.nav.activity"),
          href: "/activity",
          permission: Permissions.Config.View,
          icon: <Activity className="h-4 w-4" />,
        },
      ],
    },
  ];
}

const PAGE_TITLES: Record<string, string> = {
  "/": "overview",
  "/ai/configuration": "providers",
  "/ai/routing": "routing",
  "/knowledge": "knowledgeHub",
  "/contexts": "contextStudio",
  "/marketplace": "explore",
  "/marketplace/my-packages": "myPackages",
  "/marketplace/requests": "requests",
  "/playground": "playground",
  "/usage": "usage",
  "/activity": "activity",
};

const SECTION_OF: Record<string, string> = {
  "/ai": "aiConfiguration",
  "/knowledge": "knowledge",
  "/contexts": "knowledge",
  "/marketplace": "marketplace",
  "/playground": "insights",
  "/usage": "insights",
  "/activity": "insights",
};

export function buildBreadcrumb(pathname: string, t: Translator) {
  const nav = (key: string) => t(`shell.nav.${key}`);
  if (pathname === "/") return [{ label: nav("overview") }];

  const root = `/${pathname.split("/")[1]}`;
  const sectionKey = SECTION_OF[root];
  const items: { label: string; href?: string }[] = sectionKey
    ? [{ label: nav(sectionKey) }]
    : [];
  const titleKey = PAGE_TITLES[pathname];
  if (titleKey) return [...items, { label: nav(titleKey) }];

  const parent = Object.keys(PAGE_TITLES)
    .filter(p => p !== "/" && pathname.startsWith(`${p}/`))
    .sort((a, b) => b.length - a.length)[0];
  if (parent)
    return [
      ...items,
      { label: nav(PAGE_TITLES[parent]!), href: parent },
      { label: nav("details") },
    ];
  return items;
}
