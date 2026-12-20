export type ResourceKind = "text" | "image" | "pdf" | "binary";

/** Logical folder of the virtual file system; never a physical path */
export interface FolderNode {
  id: string;
  parentId: string | null;
  name: string;
  path: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceFile {
  id: string;
  folderId: string | null;
  name: string;
  contentType: string;
  kind: ResourceKind;
  sizeBytes: number;
  currentVersion: number;
  category: string;
  tags: string[];
  /** Package and version the file was cloned from, empty for original files */
  sourcePackage: string;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface FileVersion {
  versionNo: number;
  sizeBytes: number;
  committedAt: string;
  createdBy: string;
  note: string;
}

export type AuditAction =
  | "Upload"
  | "Rename"
  | "Move"
  | "Edit"
  | "Delete"
  | "Classify"
  | "CreateFolder"
  | "Import";

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: AuditAction;
  target: string;
  detail: string;
  fileId?: string;
}

export interface CategoryDefinition {
  key: string;
  name: string;
  description: string;
}

export type ResourceSortKey = "name" | "updatedAt" | "sizeBytes" | "kind";

export interface BrowseQuery {
  folderId: string | null;
  search?: string;
  category?: string;
  tags?: string[];
  kind?: ResourceKind;
  sortKey?: ResourceSortKey;
  sortDirection?: "asc" | "desc";
  /** Search the whole tree instead of the folder */
  global?: boolean;
}

export interface BrowseResult {
  folders: FolderNode[];
  files: ResourceFile[];
  breadcrumb: FolderNode[];
}

export interface UploadRequest {
  folderId: string | null;
  name: string;
  sizeBytes: number;
  contentType: string;
  /** Text content when the browser could read it */
  content: string | null;
}

export interface UploadProgress {
  percent: number;
}

export interface ResourceUsage {
  fileId: string;
  configurations: { id: string; name: string }[];
  packages: { id: string; name: string }[];
}

export interface DeleteReport {
  deletedFiles: number;
  deletedFolders: number;
  blocked: ResourceUsage[];
}

export interface MoveRequest {
  fileIds: string[];
  folderIds: string[];
  targetFolderId: string | null;
}

export type QuotaGroup = "documents" | "media";

export interface QuotaItem {
  group: QuotaGroup;
  usedBytes: number;
  limitBytes: number;
}

export interface StorageQuota {
  items: QuotaItem[];
}
