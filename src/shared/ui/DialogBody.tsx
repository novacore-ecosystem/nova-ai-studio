import type { ReactNode } from "react";

/** Class of a popup whose header and footer stay fixed while the body scrolls */
export const SCROLL_DIALOG =
  "flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0";

/** Scrollable body of a popup; keeps the scrollbar inside the rounded corners */
export function DialogBody({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`scroll-thin min-h-0 flex-1 overflow-y-auto ${className}`}>
      {children}
    </div>
  );
}
