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
    className = "size-4",
}: {
    entry: Entry;
    className?: string;
}) {
    if (entry.type === "folder")
        return <Folder className={`${className} text-primary`} />;
    const name = entry.file.name.toLowerCase();
    if (entry.file.kind === "image")
        return <FileImage className={`${className} text-info`} />;
    if (name.endsWith(".json"))
        return <FileJson className={`${className} text-warning`} />;
    if (name.endsWith(".csv"))
        return <FileSpreadsheet className={`${className} text-success`} />;
    if (entry.file.kind === "text" || entry.file.kind === "pdf")
        return <FileText className={`${className} text-muted-foreground`} />;
    return <FileIcon className={`${className} text-muted-foreground`} />;
}
