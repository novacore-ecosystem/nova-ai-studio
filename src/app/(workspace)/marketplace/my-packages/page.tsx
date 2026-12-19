import { MyPackagesPage } from "@/features/marketplace";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Package.View}>
            <MyPackagesPage />
        </RequireAccess>
    );
}
