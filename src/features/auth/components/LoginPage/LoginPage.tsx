"use client";

import { Sparkles } from "lucide-react";
import {
    Button,
    FormField,
    Input,
    PasswordInput,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useLoginPage } from "@/features/auth/components/LoginPage/useLoginPage";
import { Form } from "@/shared/forms";

interface LoginPageProps {
    demoAccounts: { username: string; label: string }[];
}

export function LoginPage({ demoAccounts }: LoginPageProps) {
    const { form, submit, error, pending, signInAs } = useLoginPage();
    const {
        register,
        formState: { errors },
    } = form;

    return (
        <div className="grid min-h-screen lg:grid-cols-2">
            <div className="relative hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                        <Sparkles className="size-4" />
                    </span>
                    <span className="text-lg font-semibold">
                        Nova AI Studio
                    </span>
                </div>
                <div className="space-y-4">
                    <h2 className="max-w-md text-3xl font-semibold leading-tight">
                        One workspace for models, knowledge and shared contexts.
                    </h2>
                    <p className="max-w-md text-sm text-sidebar-foreground/70">
                        Configure providers, organise the files your AI relies
                        on, compose reusable contexts and share them across the
                        NovaCore ecosystem.
                    </p>
                </div>
                <p className="text-xs text-sidebar-foreground/60">
                    NovaCore workspace
                </p>
            </div>
            <div className="flex items-center justify-center p-6">
                <div className="w-full max-w-sm space-y-6">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Sign in
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Use your NovaCore account to open the workspace.
                        </p>
                    </div>
                    <Form form={form} onSubmit={submit} className="grid gap-4">
                        <FormField
                            label="Username"
                            htmlFor="username"
                            error={errors.username?.message}
                        >
                            <Input
                                id="username"
                                autoComplete="username"
                                invalid={!!errors.username}
                                {...register("username")}
                            />
                        </FormField>
                        <FormField
                            label="Password"
                            htmlFor="password"
                            error={errors.password?.message}
                        >
                            <PasswordInput
                                id="password"
                                autoComplete="current-password"
                                invalid={!!errors.password}
                                {...register("password")}
                            />
                        </FormField>
                        {error ? (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {error}
                            </p>
                        ) : null}
                        <Button
                            type="submit"
                            loading={pending}
                            className="w-full"
                        >
                            Sign in
                        </Button>
                    </Form>
                    {demoAccounts.length ? (
                        <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
                            <p className="text-xs font-medium text-muted-foreground">
                                Development accounts (mock sign-in, any
                                password)
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {demoAccounts.map(account => (
                                    <Button
                                        key={account.username}
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={pending}
                                        onClick={() =>
                                            signInAs(account.username)
                                        }
                                    >
                                        {account.label}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
