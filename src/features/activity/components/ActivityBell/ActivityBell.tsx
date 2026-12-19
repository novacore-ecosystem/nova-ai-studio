"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import {
    Popover,
    RelativeTime,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useActivityQuery } from "@/features/activity/api/activity.queries";

/** Latest workspace events in a popover; no unread tracking in the prototype */
export function ActivityBell() {
    const { data } = useActivityQuery();
    const latest = (data ?? []).slice(0, 6);

    return (
        <Popover
            align="end"
            className="w-96 p-0"
            trigger={
                <button
                    type="button"
                    aria-label="Recent activity"
                    className="relative inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                    <Bell className="size-4" />
                    {latest.length ? (
                        <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />
                    ) : null}
                </button>
            }
        >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="text-sm font-medium">Recent activity</p>
                <Link
                    href="/activity"
                    className="text-xs text-primary hover:underline"
                >
                    View all
                </Link>
            </div>
            <ul className="max-h-96 divide-y divide-border overflow-y-auto">
                {latest.length === 0 ? (
                    <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                        Nothing yet
                    </li>
                ) : null}
                {latest.map(event => (
                    <li key={event.id} className="px-4 py-3">
                        <p className="text-sm">
                            <span className="font-medium">{event.action}</span>{" "}
                            <span className="text-muted-foreground">
                                {event.target}
                            </span>
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {event.actor} · <RelativeTime date={event.at} />
                        </p>
                    </li>
                ))}
            </ul>
        </Popover>
    );
}
