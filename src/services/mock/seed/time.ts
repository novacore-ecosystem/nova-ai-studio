/** Fixed reference instant so the seeded data is the same on every load */
export const SEED_BASE = Date.parse("2026-12-19T10:00:00.000Z");

export const ago = (hours: number) =>
    new Date(SEED_BASE - hours * 3600_000).toISOString();

export const TENANT_ID = "tenant-acme";
export const TENANT_NAME = "Acme Retail";
