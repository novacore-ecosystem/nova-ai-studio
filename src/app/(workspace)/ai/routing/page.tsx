import { ModelRoutingPage } from "@/features/model-routing";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Config.View}>
            <ModelRoutingPage />
        </RequireAccess>
    );
}
