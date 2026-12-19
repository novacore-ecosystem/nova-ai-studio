import { ActivityPage } from "@/features/activity";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Config.View}>
            <ActivityPage />
        </RequireAccess>
    );
}
