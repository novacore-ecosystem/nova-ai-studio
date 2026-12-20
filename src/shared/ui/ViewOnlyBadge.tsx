"use client";

import { Eye } from "lucide-react";
import { Badge } from "@novacore-ecosystem/frontend-next-shadcn";

import { useT } from "@/shared/i18n";

/** Tells a reader that the page is shown without edit rights */
export function ViewOnlyBadge() {
  const t = useT();

  return (
    <Badge variant="secondary" className="gap-1">
      <Eye className="size-3" /> {t("common.viewOnly")}
    </Badge>
  );
}
