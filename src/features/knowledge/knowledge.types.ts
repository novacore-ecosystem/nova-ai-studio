import type {
    FolderNode,
    ResourceFile,
} from "@/services/storage/storage.types";

export type Entry =
    | { type: "folder"; id: string; name: string; folder: FolderNode }
    | { type: "file"; id: string; name: string; file: ResourceFile };

/** Selection and drag keys carry the entry type so folder and file ids never clash */
export const entryKey = (entry: Entry) => `${entry.type}:${entry.id}`;

export function splitKeys(keys: Iterable<string>) {
    const fileIds: string[] = [];
    const folderIds: string[] = [];
    for (const key of keys) {
        const [type, id] = key.split(":") as ["file" | "folder", string];
        if (type === "file") fileIds.push(id);
        else folderIds.push(id);
    }
    return { fileIds, folderIds };
}

export const DRAG_MIME = "application/x-nova-entries";

export type ViewMode = "table" | "grid";
