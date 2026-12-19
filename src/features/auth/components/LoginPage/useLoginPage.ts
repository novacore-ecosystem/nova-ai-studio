"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { authService } from "@/features/auth/api/auth.service";
import { loginSchema, type LoginFormValues } from "@/features/auth/auth.schema";
import { useAppForm } from "@/shared/forms";
import { errorMessage } from "@/shared/lib/error-message";

export function useLoginPage() {
    const router = useRouter();
    const form = useAppForm(
        loginSchema,
        {
            defaultValues: { username: "", password: "" },
        });
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);

    const submit = async (values: LoginFormValues) => {
        setPending(true);
        setError(null);
        try {
            await authService.login(values);
            router.replace("/");
            router.refresh();
        } catch (e) {
            setError(errorMessage(e));
            setPending(false);
        }
    };

    const signInAs = (username: string) => {
        form.setValue("username", username);
        form.setValue("password", "demo");
        void form.handleSubmit(submit)();
    };

    return { form, submit, error, pending, signInAs };
}
