import {
  File as FileIcon,
  FileImage,
  FileJson,
  FileSpreadsheet,
  FileText,
  Folder,
} from "lucide-react";

import type { Entry } from "@/features/knowledge/knowledge.types";

export function FileTypeIcon({
  entry,
  className = "size-4 shrink-0",
}: {
  entry: Entry;
  className?: string;
}) {
  if (entry.type === "folder")
    return <Folder className={`${className} shrink-0 text-primary`} />;

  const name = entry.file.name.toLowerCase();
  if (entry.file.kind === "image")
    return <FileImage className={`${className} shrink-0 text-info`} />;

  if (name.endsWith(".json"))
    return <FileJson className={`${className} shrink-0 text-warning`} />;

  if (name.endsWith(".csv"))
    return <FileSpreadsheet className={`${className} shrink-0 text-success`} />;

  if (entry.file.kind === "text" || entry.file.kind === "pdf")
    return (
      <FileText className={`${className} shrink-0 text-muted-foreground`} />
    );

  return <FileIcon className={`${className} shrink-0 text-muted-foreground`} />;
}
