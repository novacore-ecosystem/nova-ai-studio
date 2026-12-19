import { Suspense } from "react";

import { KnowledgeHubPage } from "@/features/knowledge";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Context.View}>
            <Suspense>
                <KnowledgeHubPage />
            </Suspense>
        </RequireAccess>
    );
}
