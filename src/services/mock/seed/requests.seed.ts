import type { AccessRequest } from "@/services/ai/ai.types";
import { ago, TENANT_ID, TENANT_NAME } from "@/services/mock/seed/time";

type RequestSeed = Omit<AccessRequest, "history"> &
    Partial<Pick<AccessRequest, "history">>;

function req(seed: RequestSeed): AccessRequest {
    return {
        ...seed,
        history: seed.history ?? [
            {
                at: seed.createdAt,
                by: seed.requesterName,
                action: "Requested",
                note: seed.message,
            },
        ],
    };
}

export function buildRequests(): AccessRequest[] {
    return [
        req({
            id: "req-in-1",
            packageId: "pkg-acme-care",
            packageName: "Acme Customer Care Pack",
            requestedVersion: "1.1.0",
            publisherTenantId: TENANT_ID,
            publisherName: TENANT_NAME,
            requesterTenantId: "tenant-helios",
            requesterName: "Helios Logistics",
            message:
                "We want to adapt your escalation matrix for our depot desk.",
            status: "Pending",
            createdAt: ago(20),
            decidedAt: null,
            decisionNote: "",
        }),
        req({
            id: "req-in-2",
            packageId: "pkg-acme-care",
            packageName: "Acme Customer Care Pack",
            requestedVersion: "1.0.0",
            publisherTenantId: TENANT_ID,
            publisherName: TENANT_NAME,
            requesterTenantId: "tenant-lumen",
            requesterName: "Lumen Studio",
            message: "Evaluating tone guidance for client projects.",
            status: "Pending",
            createdAt: ago(8),
            decidedAt: null,
            decisionNote: "",
        }),
        req({
            id: "req-in-3",
            packageId: "pkg-acme-care",
            packageName: "Acme Customer Care Pack",
            requestedVersion: "1.0.0",
            publisherTenantId: TENANT_ID,
            publisherName: TENANT_NAME,
            requesterTenantId: "tenant-brightside",
            requesterName: "Brightside Support Co",
            message: "Partner benchmark.",
            status: "Approved",
            createdAt: ago(300),
            decidedAt: ago(290),
            decisionNote: "Approved for partners",
            history: [
                {
                    at: ago(300),
                    by: "Brightside Support Co",
                    action: "Requested",
                    note: "Partner benchmark.",
                },
                {
                    at: ago(290),
                    by: "Mina Tran",
                    action: "Approved",
                    note: "Approved for partners",
                },
            ],
        }),
        req({
            id: "req-out-1",
            packageId: "pkg-refund-pack",
            packageName: "Refund & Returns Policy Pack",
            requestedVersion: "2.0.0",
            publisherTenantId: "tenant-brightside",
            publisherName: "Brightside Support Co",
            requesterTenantId: TENANT_ID,
            requesterName: TENANT_NAME,
            message: "We want to compare it with our refund policy.",
            status: "Approved",
            createdAt: ago(150),
            decidedAt: ago(140),
            decisionNote: "Welcome aboard",
            history: [
                {
                    at: ago(150),
                    by: TENANT_NAME,
                    action: "Requested",
                    note: "We want to compare it with our refund policy.",
                },
                {
                    at: ago(140),
                    by: "Brightside Support Co",
                    action: "Approved",
                    note: "Welcome aboard",
                },
            ],
        }),
        req({
            id: "req-out-2",
            packageId: "pkg-address",
            packageName: "Address Normalization Rules",
            requestedVersion: "1.0.0",
            publisherTenantId: "tenant-helios",
            publisherName: "Helios Logistics",
            requesterTenantId: TENANT_ID,
            requesterName: TENANT_NAME,
            message: "Needed for the order management app.",
            status: "Pending",
            createdAt: ago(30),
            decidedAt: null,
            decisionNote: "",
        }),
        req({
            id: "req-out-3",
            packageId: "pkg-health-intake",
            packageName: "Healthcare Intake Assistant",
            requestedVersion: "0.4.0",
            publisherTenantId: "tenant-meridian",
            publisherName: "Meridian Health Labs",
            requesterTenantId: TENANT_ID,
            requesterName: TENANT_NAME,
            message: "Curious about the redaction rules.",
            status: "Rejected",
            createdAt: ago(500),
            decidedAt: ago(480),
            decisionNote: "Healthcare tenants only",
            history: [
                {
                    at: ago(500),
                    by: TENANT_NAME,
                    action: "Requested",
                    note: "Curious about the redaction rules.",
                },
                {
                    at: ago(480),
                    by: "Meridian Health Labs",
                    action: "Rejected",
                    note: "Healthcare tenants only",
                },
            ],
        }),
    ];
}
