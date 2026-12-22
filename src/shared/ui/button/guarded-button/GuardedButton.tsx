"use client";

import type { ComponentProps } from "react";
import { Button, Tooltip } from "@novacore-ecosystem/frontend-next-shadcn";

import { useT } from "@/shared/i18n";

interface GuardedButtonProps extends ComponentProps<typeof Button> {
  /** False keeps the button visible but disabled, with the reason on hover */
  allowed: boolean;
  reason?: string;
}

/** Shows every action to everyone; people without the permission see why it is off */
export function GuardedButton({
  allowed,
  reason,
  disabled,
  ...props
}: GuardedButtonProps) {
  const t = useT();
  if (allowed) return <Button {...props} disabled={disabled} />;

  return (
    <Tooltip content={reason ?? t("common.needsManage")}>
      <span className="inline-flex" tabIndex={0}>
        <Button {...props} disabled className="pointer-events-none" />
      </span>
    </Tooltip>
  );
}
