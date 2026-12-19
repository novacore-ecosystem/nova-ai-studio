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
import type { NavigationGroup } from "@novacore-ecosystem/frontend-next-shadcn";

import { Permissions } from "@/shared/authorization/permissions";

/**
 * Group ids are storage keys for the open or closed state; renaming one
 * resets what users saved
 */
export function buildNavigation(): NavigationGroup[] {
    return [
        {
            id: "root",
            items: [
                {
                    id: "overview",
                    label: "Overview",
                    href: "/",
                    icon: <LayoutDashboard className="h-4 w-4" />,
                },
            ],
        },
        {
            id: "ai",
            title: "AI configuration",
            collapsible: true,
            items: [
                {
                    id: "ai-configuration",
                    label: "Providers & models",
                    href: "/ai/configuration",
                    permission: Permissions.Config.View,
                    icon: <Settings2 className="h-4 w-4" />,
                },
                {
                    id: "ai-routing",
                    label: "Model routing",
                    href: "/ai/routing",
                    permission: Permissions.Config.View,
                    icon: <Route className="h-4 w-4" />,
                },
            ],
        },
        {
            id: "knowledge",
            title: "Knowledge",
            collapsible: true,
            items: [
                {
                    id: "knowledge-hub",
                    label: "Knowledge Hub",
                    href: "/knowledge",
                    permission: Permissions.Context.View,
                    icon: <FolderTree className="h-4 w-4" />,
                },
                {
                    id: "context-studio",
                    label: "Context Studio",
                    href: "/contexts",
                    permission: Permissions.Context.View,
                    icon: <Layers className="h-4 w-4" />,
                },
            ],
        },
        {
            id: "marketplace",
            title: "Marketplace",
            collapsible: true,
            items: [
                {
                    id: "marketplace-explore",
                    label: "Explore",
                    href: "/marketplace",
                    permission: Permissions.Marketplace.Browse,
                    icon: <Store className="h-4 w-4" />,
                },
                {
                    id: "marketplace-packages",
                    label: "My packages",
                    href: "/marketplace/my-packages",
                    permission: Permissions.Package.View,
                    icon: <PackageOpen className="h-4 w-4" />,
                },
                {
                    id: "marketplace-requests",
                    label: "Requests",
                    href: "/marketplace/requests",
                    permission: Permissions.Marketplace.Browse,
                    icon: <GitPullRequest className="h-4 w-4" />,
                },
            ],
        },
        {
            id: "insights",
            title: "Test & insights",
            collapsible: true,
            items: [
                {
                    id: "playground",
                    label: "Playground",
                    href: "/playground",
                    permission: Permissions.Context.View,
                    icon: <TestTube2 className="h-4 w-4" />,
                },
                {
                    id: "usage",
                    label: "Usage",
                    href: "/usage",
                    permission: Permissions.Config.View,
                    icon: <BarChart3 className="h-4 w-4" />,
                },
                {
                    id: "activity",
                    label: "Activity",
                    href: "/activity",
                    permission: Permissions.Config.View,
                    icon: <Activity className="h-4 w-4" />,
                },
            ],
        },
    ];
}

const PAGE_TITLES: Record<string, string> = {
    "/": "Overview",
    "/ai/configuration": "Providers & models",
    "/ai/routing": "Model routing",
    "/knowledge": "Knowledge Hub",
    "/contexts": "Context Studio",
    "/marketplace": "Explore",
    "/marketplace/my-packages": "My packages",
    "/marketplace/requests": "Requests",
    "/playground": "Playground",
    "/usage": "Usage",
    "/activity": "Activity",
};

const SECTION_OF: Record<string, string> = {
    "/ai": "AI configuration",
    "/knowledge": "Knowledge",
    "/contexts": "Knowledge",
    "/marketplace": "Marketplace",
    "/playground": "Test & insights",
    "/usage": "Test & insights",
    "/activity": "Test & insights",
};

export function buildBreadcrumb(pathname: string) {
    if (pathname === "/") return [{ label: "Overview" }];
    const root = `/${pathname.split("/")[1]}`;
    const section = SECTION_OF[root];
    const items: { label: string; href?: string }[] = section
        ? [{ label: section }]
        : [];
    const title = PAGE_TITLES[pathname];
    if (title) return [...items, { label: title }];

    const parent = Object.keys(PAGE_TITLES)
        .filter(p => p !== "/" && pathname.startsWith(`${p}/`))
        .sort((a, b) => b.length - a.length)[0];
    if (parent)
        return [
            ...items,
            { label: PAGE_TITLES[parent]!, href: parent },
            { label: "Details" },
        ];
    return items;
}
