"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Download, Search, Star } from "lucide-react";
import {
    Badge,
    EmptyState,
    ErrorState,
    Input,
    LoadingState,
    PageHeader,
    Select,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    usePackageCategoriesQuery,
    usePackagesQuery,
} from "@/features/marketplace/api/marketplace.queries";
import { PackageDetail } from "@/features/marketplace/components/PackageDetail";
import type { MarketplacePackage } from "@/services/ai/ai.types";
import { SampleDataBadge } from "@/shared/ui";

const TONES = [
    "from-sky-500/30 to-sky-500/5",
    "from-emerald-500/30 to-emerald-500/5",
    "from-amber-500/30 to-amber-500/5",
    "from-rose-500/30 to-rose-500/5",
    "from-violet-500/30 to-violet-500/5",
    "from-teal-500/30 to-teal-500/5",
];

function PackageCard({
    pkg,
    onOpen,
}: {
    pkg: MarketplacePackage;
    onOpen: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onOpen}
            className="flex flex-col overflow-hidden rounded-lg border border-border bg-card text-left transition hover:border-primary/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <div
                className={`h-16 bg-gradient-to-br ${TONES[pkg.tone % TONES.length]}`}
            />
            <div className="flex flex-1 flex-col gap-2 p-3">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold leading-tight">{pkg.name}</h3>
                    {pkg.featured ? (
                        <Star className="size-4 shrink-0 text-warning" />
                    ) : null}
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                    {pkg.description}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                    <Badge variant="secondary">{pkg.category}</Badge>
                    {pkg.accessMode === "Approval" ? (
                        <Badge variant="outline">Approval</Badge>
                    ) : null}
                    {pkg.status === "Withdrawn" ? (
                        <Badge variant="outline">Unpublished</Badge>
                    ) : null}
                    <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                        <Download className="size-3.5" /> {pkg.importCount}
                    </span>
                </div>
                <p className="text-xs text-muted-foreground">
                    {pkg.publisherName} · v{pkg.latestVersion}
                </p>
            </div>
        </button>
    );
}

export function ExplorePage() {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const packages = usePackagesQuery();
    const categories = usePackageCategoriesQuery().data ?? [];
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [access, setAccess] = useState("");

    const openId = params.get("package");
    const open = (id: string | null) =>
        router.replace(id ? `${pathname}?package=${id}` : pathname);

    const all = packages.data ?? [];
    const filtered = useMemo(
        () => {
            const term = search.trim().toLowerCase();
            return all.filter(
                p =>
                    p.status === "Active" &&
                (!category || p.category === category) &&
                (!access || p.accessMode === access) &&
                (!term ||
                    [p.name, p.description, p.publisherName, ...p.tags]
                        .join(" ")
                        .toLowerCase()
                        .includes(term)),
            );
        },
        [all, search, category, access]);

    const featured = filtered.filter(p => p.featured);
    const filtering = !!(search || category || access);
    const selected = all.find(p => p.id === openId) ?? null;

    return (
        <>
            <PageHeader
                title="Context Marketplace"
                description="Browse context packages shared by other teams. Importing copies the files into your Knowledge Hub."
                status={<SampleDataBadge label="Sample packages" />}
            />
            <div className="mb-4 flex flex-wrap items-center gap-2">
                <div className="relative min-w-[12rem] flex-1 sm:max-w-sm">
                    <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                    <Input
                        aria-label="Search packages"
                        placeholder="Search packages"
                        className="pl-8"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />
                </div>
                <Select
                    className="w-44"
                    value={category || "all"}
                    onValueChange={value =>
                        setCategory(value === "all" ? "" : value)
                    }
                    options={[
                        { value: "all", label: "All categories" },
                        ...categories.map(c => ({
                            value: c.key,
                            label: c.name,
                        })),
                    ]}
                />
                <Select
                    className="w-40"
                    value={access || "all"}
                    onValueChange={value =>
                        setAccess(value === "all" ? "" : value)
                    }
                    options={[
                        { value: "all", label: "Any access" },
                        { value: "Open", label: "Open access" },
                        { value: "Approval", label: "Approval required" },
                    ]}
                />
            </div>

            {packages.isLoading ? <LoadingState /> : null}
            {packages.isError ? (
                <ErrorState onRetry={() => void packages.refetch()} />
            ) : null}
            {packages.data && filtered.length === 0 ? (
                <EmptyState
                    title="No packages match"
                    description="Try a different search or clear the filters."
                />
            ) : null}

            {!filtering && featured.length > 0 ? (
                <section className="mb-6 space-y-2">
                    <h2 className="font-semibold">Featured</h2>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {featured.map(pkg => (
                            <PackageCard
                                key={pkg.id}
                                pkg={pkg}
                                onOpen={() => open(pkg.id)}
                            />
                        ))}
                    </div>
                </section>
            ) : null}

            {filtered.length > 0 ? (
                <section className="space-y-2">
                    <h2 className="font-semibold">
                        {filtering ? "Results" : "All packages"}
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {filtered.map(pkg => (
                            <PackageCard
                                key={pkg.id}
                                pkg={pkg}
                                onOpen={() => open(pkg.id)}
                            />
                        ))}
                    </div>
                </section>
            ) : null}

            <Sheet
                open={!!selected}
                onOpenChange={value => !value && open(null)}
            >
                <SheetContent size="wide">
                    <SheetHeader>
                        <SheetTitle>{selected?.name}</SheetTitle>
                        <SheetDescription>
                            By {selected?.publisherName} · v
                            {selected?.latestVersion}
                        </SheetDescription>
                    </SheetHeader>
                    <div className="overflow-y-auto">
                        {selected ? <PackageDetail pkg={selected} /> : null}
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
}
