import { RequestsPage } from "@/features/marketplace";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Marketplace.Browse}>
            <RequestsPage />
        </RequireAccess>
    );
}
