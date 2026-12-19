import { Suspense } from "react";

import { PlaygroundPage } from "@/features/playground";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Execute}>
            <Suspense>
                <PlaygroundPage />
            </Suspense>
        </RequireAccess>
    );
}
