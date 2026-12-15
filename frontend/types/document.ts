export type SupportedExtension = ".pdf" | ".docx" | ".txt";

export type UploadStatus = "idle" | "selected" | "uploading" | "success" | "error";

export interface UploadResponse {
  message: string;
  documentId: string;
  fileName: string;
  totalChunks: number;
  insertedCount: number;
}

export interface DocumentRecord {
  documentId: string;
  fileName: string;
  fileType: SupportedExtension;
  fileSize?: number;
  totalChunks?: number;
  uploadedAt: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  extension?: SupportedExtension;
}
