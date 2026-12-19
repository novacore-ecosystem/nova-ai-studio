import { AiConfigurationPage } from "@/features/ai-configuration";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
    return (
        <RequireAccess permission={Permissions.Config.View}>
            <AiConfigurationPage />
        </RequireAccess>
    );
}
