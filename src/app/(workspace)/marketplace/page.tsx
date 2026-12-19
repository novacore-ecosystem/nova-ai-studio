import { Suspense } from "react";

import { ExplorePage } from "@/features/marketplace";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Marketplace.Browse}>
            <Suspense>
                <ExplorePage />
            </Suspense>
        </RequireAccess>
    );
}
