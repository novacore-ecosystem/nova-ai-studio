import type {
    AuditEntry,
    BrowseQuery,
    BrowseResult,
    CategoryDefinition,
    DeleteReport,
    FileVersion,
    FolderNode,
    MoveRequest,
    ResourceFile,
    ResourceUsage,
    UploadProgress,
    UploadRequest,
} from "@/services/storage/storage.types";

/** Logical file system exposed to the Knowledge Hub */
export interface ContextResourceService {
    listFolders(): Promise<FolderNode[]>;
    browse(query: BrowseQuery): Promise<BrowseResult>;
    listCategories(): Promise<CategoryDefinition[]>;
    listTags(): Promise<string[]>;
    getFile(id: string): Promise<ResourceFile>;
    listAllFiles(): Promise<ResourceFile[]>;
    createFolder(parentId: string | null, name: string): Promise<FolderNode>;
    renameFolder(id: string, name: string): Promise<FolderNode>;
    renameFile(id: string, name: string): Promise<ResourceFile>;
    move(request: MoveRequest): Promise<void>;
    upload(
        request: UploadRequest,
        onProgress: (progress: UploadProgress) => void): Promise<ResourceFile>;
    getContent(id: string): Promise<string>;
    saveContent(
        id: string,
        content: string,
        note: string): Promise<ResourceFile>;
    classify(
        id: string,
        category: string,
        tags: string[]): Promise<ResourceFile>;
    listVersions(id: string): Promise<FileVersion[]>;
    getUsage(fileIds: string[]): Promise<ResourceUsage[]>;
    getFolderUsage(folderId: string): Promise<ResourceUsage[]>;
    delete(
        fileIds: string[],
        folderIds: string[],
        force: boolean): Promise<DeleteReport>;
    listAudit(fileId?: string): Promise<AuditEntry[]>;
    createDownloadUrl(id: string): Promise<{ url: string; name: string }>;
}
