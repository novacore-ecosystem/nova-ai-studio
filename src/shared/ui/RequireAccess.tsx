"use client";

import type { ReactNode } from "react";
import { AccessDenied } from "@novacore-ecosystem/frontend-next-shadcn";

import { useCan } from "@/shared/auth";

/** Hides a page when the permission is missing; the backend still enforces it */
export function RequireAccess({
    permission,
    children,
}: {
    permission: string | string[];
    children: ReactNode;
}) {
    const can = useCan();
    if (!can(permission)) return <AccessDenied homeHref="/" backHref="/" />;
    return <>{children}</>;
}
