import type { ActivityKind } from "@/services/ai/ai.types";
import type { AuditAction } from "@/services/storage/storage.types";
import { nowIso } from "@/services/mock/helpers";
import { nextId, type MockDb } from "@/services/mock/mock-db";

export function logActivity(
    db: MockDb,
    kind: ActivityKind,
    action: string,
    target: string,
    detail: string): void {
    db.activity.unshift({
        id: nextId(db, "act"),
        at: nowIso(),
        actor: db.actor,
        kind,
        action,
        target,
        detail,
    });
    db.activity.length = Math.min(db.activity.length, 200);
}

export function logAudit(
    db: MockDb,
    action: AuditAction,
    target: string,
    detail: string,
    fileId?: string): void {
    db.audit.unshift({
        id: nextId(db, "aud"),
        at: nowIso(),
        actor: db.actor,
        action,
        target,
        detail,
        fileId,
    });
    db.audit.length = Math.min(db.audit.length, 300);
}
