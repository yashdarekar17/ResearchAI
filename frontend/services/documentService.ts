import axios, { AxiosError, AxiosProgressEvent } from "axios";
import { DocumentRecord, SupportedExtension, UploadResponse, ValidationResult } from "@/types/document";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const SUPPORTED_EXTENSIONS: SupportedExtension[] = [".pdf", ".docx", ".txt"];

const EXTENSION_MIME_MAP: Record<SupportedExtension, string[]> = {
  ".pdf": ["application/pdf"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
  ],
  ".txt": ["text/plain"],
};

export function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf(".");
  if (idx === -1) return "";
  return fileName.slice(idx).toLowerCase();
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/**
 * Validates a file before upload.
 * Note: Backend Multer config (`multer({ dest: "uploads/" })`) does not set a `limits.fileSize` cap.
 */
export function validateDocumentFile(file: File): ValidationResult {
  const ext = getFileExtension(file.name);

  if (!SUPPORTED_EXTENSIONS.includes(ext as SupportedExtension)) {
    return {
      valid: false,
      error: "Unsupported file format. Please upload PDF, DOCX, or TXT.",
    };
  }

  const typedExt = ext as SupportedExtension;

  if (file.size === 0) {
    return {
      valid: false,
      error: "The selected file is empty. Please choose a non-empty document.",
    };
  }

  if (file.type) {
    const allowedMimes = EXTENSION_MIME_MAP[typedExt];
    if (!allowedMimes.includes(file.type)) {
      return {
        valid: false,
        error: "Unsupported file format. Please upload PDF, DOCX, or TXT.",
      };
    }
  }

  return {
    valid: true,
    extension: typedExt,
  };
}

export async function uploadDocument(
  file: File,
  onProgress?: (percent: number) => void,
  userId?: number
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("document", file);
  if (userId !== undefined) {
    formData.append("userId", String(userId));
  }

  try {
    const response = await axios.post<UploadResponse>(`${API_BASE_URL}/upload`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent: AxiosProgressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });

    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const axiosErr = err as AxiosError<{ message?: string | { message?: string } }>;
      if (!axiosErr.response) {
        throw new Error(
          "Unable to reach the server. Please check that the backend is running and accessible."
        );
      }
      const status = axiosErr.response.status;
      if (status === 413) {
        throw new Error("File is too large for the server to process.");
      }
      const serverMsg = axiosErr.response.data?.message;
      const msgText =
        typeof serverMsg === "string"
          ? serverMsg
          : serverMsg?.message || "Document processing failed on the server.";
      throw new Error(msgText);
    }

    throw new Error("An unexpected error occurred while uploading.");
  }
}

export async function getUserDocuments(
  userId: number
): Promise<DocumentRecord[]> {
  try {
    const response = await axios.get<{ documents: DocumentRecord[] }>(
      `${API_BASE_URL}/documents/${userId}`
    );
    return response.data.documents || [];
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      if (!axiosErr.response) {
        throw new Error(
          "Unable to reach the server to load your documents."
        );
      }
      throw new Error(
        axiosErr.response.data?.message || "Failed to load your documents."
      );
    }
    throw new Error("An unexpected error occurred while loading documents.");
  }
}

export async function createConversation(
  userId: number,
  documentId: string,
  title?: string
): Promise<string> {
  const response = await axios.post<{ conversation: { id: string } }>(
    `${API_BASE_URL}/conversations`,
    { userId, documentId, title }
  );
  return response.data.conversation.id;
}

export interface ConversationSummary {
  id: string;
  user_id: number;
  document_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export async function getUserConversations(
  userId: number
): Promise<ConversationSummary[]> {
  const response = await axios.get<{ conversations: ConversationSummary[] }>(
    `${API_BASE_URL}/conversations/${userId}`
  );
  return response.data.conversations || [];
}

export interface StoredMessage {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export async function getConversationMessages(
  conversationId: string,
  userId: number
): Promise<StoredMessage[]> {
  const response = await axios.get<{ messages: StoredMessage[] }>(
    `${API_BASE_URL}/conversations/${conversationId}/messages`,
    { params: { userId } }
  );
  return response.data.messages || [];
}

export async function askDocumentQuestion(
  question: string,
  documentId: string,
  conversationId: string,
  userId: number
): Promise<string> {
  const response = await axios.post<{ answer: string }>(`${API_BASE_URL}/ask`, {
    question,
    documentId,
    conversationId,
    userId,
  });
  return response.data.answer;
}
