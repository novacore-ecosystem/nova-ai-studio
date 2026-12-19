import type { LoginFormValues } from "@/features/auth/auth.schema";

interface SessionResponse {
    success: boolean;
    message?: string;
}

async function call(path: string, body?: unknown): Promise<void> {
    const response = await fetch(
        `/api/session/${path}`,
        {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: body ? JSON.stringify(body) : undefined,
        });
    const result = (await response
        .json()
        .catch(() => null)) as SessionResponse | null;
    if (!response.ok || !result?.success)
        throw new Error(result?.message ?? "Request failed");
}

export const authService = {
    login: (values: LoginFormValues) => call("login", values),
    logout: () => call("logout"),
};
