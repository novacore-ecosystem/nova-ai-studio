import { describe, expect, it } from "vitest";

import {
    decodeMockSession,
    encodeMockSession,
    mockLogin,
} from "@/shared/auth/server/mock-auth.adapter";

describe(
    "mockLogin",
    () => {
        it(
            "accepts a demo account with any password",
            () => {
                expect(mockLogin("admin", "x")?.name).toBeTruthy();
                expect(mockLogin(" ADMIN ", "x")).not.toBeNull();
            });

        it(
            "rejects an unknown account or an empty password",
            () => {
                expect(mockLogin("nobody", "x")).toBeNull();
                expect(mockLogin("admin", "")).toBeNull();
            });

        it(
            "gives the viewer fewer permissions than the admin",
            () => {
                const admin = mockLogin("admin", "x")!;
                const viewer = mockLogin("viewer", "x")!;
                expect(viewer.permissions.length).toBeLessThan(
                    admin.permissions.length,
                );
            });
    });

describe(
    "mock session cookie",
    () => {
        it(
            "round trips a user",
            () => {
                const user = mockLogin("editor", "x")!;
                expect(decodeMockSession(encodeMockSession(user))).toEqual(user);
            });

        it(
            "returns null for garbage",
            () => {
                expect(decodeMockSession("not-a-session")).toBeNull();
            });
    });
