"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

import {
  usePackageCategoriesQuery,
  usePackagesQuery,
} from "@/features/marketplace/api/marketplace.queries";

const EMPTY: never[] = [];

export function useExplorePage() {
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

  const all = packages.data ?? EMPTY;
  const filtered = useMemo(() => {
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
  }, [all, search, category, access]);

  const featured = filtered.filter(p => p.featured);
  const filtering = !!(search || category || access);
  const selected = all.find(p => p.id === openId) ?? null;

  return {
    packages,
    categories,
    search,
    setSearch,
    category,
    setCategory,
    access,
    setAccess,
    open,
    filtered,
    featured,
    filtering,
    selected,
  };
}
