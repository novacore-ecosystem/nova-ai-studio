import { Suspense } from "react";

import { ContextStudioPage } from "@/features/contexts";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Context.View}>
            <Suspense>
                <ContextStudioPage />
            </Suspense>
        </RequireAccess>
    );
}
