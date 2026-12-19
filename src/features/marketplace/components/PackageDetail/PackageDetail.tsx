"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, FileText, Send } from "lucide-react";
import {
    Badge,
    Button,
    RelativeTime,
    Select,
    Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    useImportMutation,
    useImportsQuery,
    useRequestAccessMutation,
    useRequestsQuery,
} from "@/features/marketplace/api/marketplace.queries";
import type { MarketplacePackage } from "@/services/ai/ai.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { formatBytes, formatTokens } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";
import { SampleDataBadge } from "@/shared/ui";

export function PackageDetail({ pkg }: { pkg: MarketplacePackage }) {
    const toast = useToast();
    const user = useSessionUser();
    const can = useCan();
    const requests = useRequestsQuery().data ?? [];
    const imports = useImportsQuery().data ?? [];
    const requestAccess = useRequestAccessMutation();
    const importPackage = useImportMutation();
    const [version, setVersion] = useState(pkg.latestVersion);
    const [message, setMessage] = useState("");

    useEffect(() => setVersion(pkg.latestVersion), [pkg.id, pkg.latestVersion]);

    const selected =
        pkg.versions.find(v => v.version === version) ?? pkg.versions.at(-1)!;
    const own = pkg.publisherTenantId === user.tenant.id;
    const mine = requests.find(
        r =>
            r.packageId === pkg.id &&
            r.requesterTenantId === user.tenant.id &&
            (r.status === "Pending" || r.status === "Approved"),
    );
    const allowed =
        own || pkg.accessMode === "Open" || mine?.status === "Approved";
    const imported = imports.some(
        i => i.packageId === pkg.id && i.version === version,
    );
    const withdrawn = pkg.status === "Withdrawn";
    const canImport = can(Permissions.Context.Manage);

    const run = async (action: () => Promise<unknown>, done: string) => {
        try {
            await action();
            toast.success(done);
        } catch (error) {
            toast.error("Could not complete", errorMessage(error));
        }
    };

    return (
        <div className="space-y-5 p-4 text-sm">
            <p>{pkg.description}</p>
            <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">{pkg.category}</Badge>
                <Badge variant="outline">
                    {pkg.accessMode === "Open"
                        ? "Open access"
                        : "Approval required"}
                </Badge>
                {withdrawn ? (
                    <Badge variant="destructive">Unpublished</Badge>
                ) : null}
                {pkg.tags.map(tag => (
                    <Badge key={tag} variant="outline">
                        {tag}
                    </Badge>
                ))}
            </div>
            <dl className="grid grid-cols-[7rem_1fr] gap-y-1.5">
                <dt className="text-muted-foreground">Publisher</dt>
                <dd>{pkg.publisherName}</dd>
                <dt className="text-muted-foreground">Imports</dt>
                <dd>{pkg.importCount}</dd>
                <dt className="text-muted-foreground">Updated</dt>
                <dd>
                    <RelativeTime date={pkg.updatedAt} />
                </dd>
                <dt className="text-muted-foreground">Works with</dt>
                <dd>
                    {pkg.compatibility.applications.join(", ") ||
                        "Any application"}
                </dd>
                <dt className="text-muted-foreground">Needs Studio</dt>
                <dd>{pkg.compatibility.minStudioVersion} or newer</dd>
                <dt className="text-muted-foreground">License</dt>
                <dd className="space-y-1">
                    <span className="flex items-center gap-2">
                        {pkg.license.name}{" "}
                        <SampleDataBadge label="Placeholder" />
                    </span>
                    <span className="block text-xs text-muted-foreground">
                        {pkg.license.summary}
                    </span>
                </dd>
            </dl>

            <section className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold">Contents</h3>
                    <Select
                        className="w-32"
                        value={version}
                        onValueChange={setVersion}
                        options={[...pkg.versions].reverse().map(v => ({
                            value: v.version,
                            label: `v${v.version}`,
                        }))}
                    />
                </div>
                {selected.notes ? (
                    <p className="text-muted-foreground">{selected.notes}</p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                    {selected.manifest.files.length} files,{" "}
                    {formatBytes(selected.manifest.totalBytes)}, about{" "}
                    {formatTokens(selected.manifest.totalTokens)} tokens.
                    Imports are independent copies.
                </p>
                <ul className="space-y-1">
                    {selected.manifest.files.map(file => (
                        <li
                            key={file.path}
                            className="flex items-center gap-2 rounded border border-border px-2 py-1"
                        >
                            <FileText className="size-4 shrink-0 text-muted-foreground" />
                            <span className="min-w-0 flex-1 truncate">
                                {file.path}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {formatBytes(file.sizeBytes)}
                            </span>
                        </li>
                    ))}
                </ul>
                {selected.manifest.instructions ? (
                    <details className="rounded border border-border">
                        <summary className="cursor-pointer px-2 py-1.5">
                            Instructions
                        </summary>
                        <pre className="whitespace-pre-wrap border-t border-border p-2 text-xs">
                            {selected.manifest.instructions}
                        </pre>
                    </details>
                ) : null}
            </section>

            <section className="space-y-2 border-t border-border pt-4">
                {own ? (
                    <p className="text-muted-foreground">
                        You published this package. Manage it in{" "}
                        <Link
                            className="underline"
                            href="/marketplace/my-packages"
                        >
                            My packages
                        </Link>
                        .
                    </p>
                ) : withdrawn ? (
                    <p className="text-muted-foreground">
                        The publisher unpublished this package. It cannot be
                        imported.
                    </p>
                ) : allowed ? (
                    <Button
                        disabled={
                            imported || importPackage.isPending || !canImport
                        }
                        onClick={() =>
                            run(
                                () =>
                                    importPackage.mutateAsync({
                                        packageId: pkg.id,
                                        version,
                                    }),
                                `Imported v${version} into /Imported`,
                            )
                        }
                    >
                        <Download className="size-4" />
                        {imported
                            ? "Already imported"
                            : importPackage.isPending
                              ? "Importing..."
                              : `Import v${version}`}
                    </Button>
                ) : mine?.status === "Pending" ? (
                    <p className="text-muted-foreground">
                        Access requested. Waiting for the publisher.{" "}
                        <Link
                            className="underline"
                            href="/marketplace/requests"
                        >
                            View request
                        </Link>
                    </p>
                ) : (
                    <div className="space-y-2">
                        <Textarea
                            rows={3}
                            placeholder="Tell the publisher why you need access"
                            value={message}
                            onChange={event => setMessage(event.target.value)}
                        />
                        <Button
                            disabled={requestAccess.isPending}
                            onClick={() =>
                                run(
                                    () =>
                                        requestAccess.mutateAsync({
                                            packageId: pkg.id,
                                            version,
                                            message,
                                        }),
                                    "Access requested",
                                )
                            }
                        >
                            <Send className="size-4" /> Request access
                        </Button>
                    </div>
                )}
                {!own && !withdrawn && imported ? (
                    <p className="text-xs text-muted-foreground">
                        The import is a separate copy in /Imported with an
                        unassigned context. Nothing is activated automatically.
                    </p>
                ) : null}
            </section>
        </div>
    );
}
