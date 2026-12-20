"use client";

import { useEffect, useState } from "react";

import {
  useImportMutation,
  useImportsQuery,
  useRequestAccessMutation,
  useRequestsQuery,
} from "@/features/marketplace/api/marketplace.queries";
import type { MarketplacePackage } from "@/services/ai/ai.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function usePackageDetail({ pkg }: { pkg: MarketplacePackage }) {
  const t = useT();
  const toast = useToast();
  const user = useSessionUser();
  const can = useCan();
  const requests = useRequestsQuery().data ?? [];
  const imports = useImportsQuery().data ?? [];
  const requestAccess = useRequestAccessMutation();
  const importPackage = useImportMutation();
  const [version, setVersion] = useState(pkg.latestVersion);
  const [message, setMessage] = useState("");

  useEffect(() => setVersion(pkg.latestVersion), [pkg.id, pkg.latestVersion]);

  const selected =
    pkg.versions.find(v => v.version === version) ?? pkg.versions.at(-1)!;
  const own = pkg.publisherTenantId === user.tenant.id;
  const mine = requests.find(
    r =>
      r.packageId === pkg.id &&
      r.requesterTenantId === user.tenant.id &&
      (r.status === "Pending" || r.status === "Approved"),
  );
  const allowed =
    own || pkg.accessMode === "Open" || mine?.status === "Approved";
  const imported = imports.some(
    i => i.packageId === pkg.id && i.version === version,
  );
  const withdrawn = pkg.status === "Withdrawn";
  const canImport = can(Permissions.Context.Manage);

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (error) {
      toast.error(t("market.error"), errorMessage(error));
    }
  };

  return {
    requestAccess,
    importPackage,
    version,
    setVersion,
    message,
    setMessage,
    selected,
    own,
    mine,
    allowed,
    imported,
    withdrawn,
    canImport,
    run,
  };
}
