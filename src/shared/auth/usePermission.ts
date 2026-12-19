"use client";

import { useCallback } from "react";
import {
    hasAllPermissions,
    hasAnyPermission,
} from "@novacore-ecosystem/frontend-foundation";

import { useSessionUser } from "@/shared/auth/SessionProvider";

/** Reports whether the signed-in user holds a permission; UI hint only, the backend enforces */
export function useCan() {
    const { permissions } = useSessionUser();
    return useCallback(
        (required: string | string[], all = false) => {
            const list = Array.isArray(required) ? required : [required];
            return all
                ? hasAllPermissions(permissions, list)
                : hasAnyPermission(permissions, list);
        },
        [permissions]);
}
