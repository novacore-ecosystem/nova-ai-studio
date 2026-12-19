/** Tenant the signed-in user works in; the mock phase has a single tenant */
export interface TenantInfo {
    id: string;
    name: string;
}

export type SortDirection = "asc" | "desc";

/** Marks data that comes from the mock layer instead of a backend */
export interface MockNotice {
    isSample: true;
    label: string;
}
