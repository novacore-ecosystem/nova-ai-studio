"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { SessionUser } from "@/shared/auth/session.types";

const SessionContext = createContext<SessionUser | null>(null);

/** Receives the user resolved on the server, so the first render already has it */
export function SessionProvider({
    user,
    children,
}: {
    user: SessionUser;
    children: ReactNode;
}) {
    return (
        <SessionContext.Provider value={user}>
            {children}
        </SessionContext.Provider>
    );
}

export function useSessionUser(): SessionUser {
    const user = useContext(SessionContext);
    if (!user)
        throw new Error("useSessionUser must be used inside the workspace");
    return user;
}
