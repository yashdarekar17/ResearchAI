"use client";

import React, { useState } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DocumentRecord, SupportedExtension, UploadStatus } from "@/types/document";
import {
  getFileExtension,
  uploadDocument,
  validateDocumentFile,
} from "@/services/documentService";
import { useAuth } from "@/context/AuthContext";
import { UploadDropzone } from "./UploadDropzone";
import { SelectedFileCard } from "./SelectedFileCard";
import { UploadProgress } from "./UploadProgress";
import { UploadSuccess } from "./UploadSuccess";

interface DocumentUploadProps {
  onUploadSuccess: (doc: DocumentRecord) => void;
  fileInputRef?: React.RefObject<HTMLInputElement | null>;
}

export function DocumentUpload({ onUploadSuccess, fileInputRef }: DocumentUploadProps) {
  const { user } = useAuth();
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedExtension, setSelectedExtension] = useState<SupportedExtension>(".pdf");
  const [progress, setProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadedDoc, setUploadedDoc] = useState<{
    documentId: string;
    fileName: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setErrorMessage(null);
    const validation = validateDocumentFile(file);

    if (!validation.valid || !validation.extension) {
      setSelectedFile(null);
      setStatus("error");
      setErrorMessage(validation.error || "Invalid file selected.");
      return;
    }

    setSelectedFile(file);
    setSelectedExtension(validation.extension);
    setStatus("selected");
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setErrorMessage(null);
    setProgress(null);
    setStatus("idle");
  };

  const handleUpload = async () => {
    if (!selectedFile || status === "uploading") return;

    setStatus("uploading");
    setErrorMessage(null);
    setProgress(null);

    try {
      const result = await uploadDocument(
        selectedFile,
        (pct) => {
          setProgress(pct);
        },
        user?.id ? Number(user.id) : undefined
      );

      const ext = (getFileExtension(result.fileName || selectedFile.name) ||
        selectedExtension) as SupportedExtension;

      const newDoc: DocumentRecord = {
        documentId: result.documentId,
        fileName: result.fileName || selectedFile.name,
        fileType: ext,
        fileSize: selectedFile.size,
        totalChunks: result.totalChunks,
        uploadedAt: new Date().toISOString(),
      };

      setUploadedDoc({
        documentId: newDoc.documentId,
        fileName: newDoc.fileName,
      });
      setStatus("success");
      onUploadSuccess(newDoc);

      setToastMessage(`"${newDoc.fileName}" uploaded successfully.`);
      setTimeout(() => setToastMessage(null), 4500);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to upload document. Please try again."
      );
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setUploadedDoc(null);
    setErrorMessage(null);
    setProgress(null);
    setStatus("idle");
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Quick Upload
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          RAG Ready
        </span>
      </div>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 right-6 z-50 rounded-xl border border-emerald-200 bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-lg"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col justify-center">
        {status === "idle" && (
          <UploadDropzone onFileSelect={handleFileSelect} inputRef={fileInputRef} />
        )}

        {status === "selected" && selectedFile && (
          <SelectedFileCard
            file={selectedFile}
            extension={selectedExtension}
            onRemove={handleRemoveFile}
            onUpload={handleUpload}
          />
        )}

        {status === "uploading" && selectedFile && (
          <UploadProgress fileName={selectedFile.name} progress={progress} />
        )}

        {status === "success" && uploadedDoc && (
          <UploadSuccess
            documentId={uploadedDoc.documentId}
            fileName={uploadedDoc.fileName}
            onUploadAnother={handleReset}
          />
        )}

        {status === "error" && (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div className="flex-1 text-xs">
                <p className="font-semibold">Upload failed</p>
                <p className="mt-0.5 text-rose-700">{errorMessage}</p>
              </div>
              {selectedFile && (
                <button
                  type="button"
                  onClick={handleUpload}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-rose-700"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </button>
              )}
            </div>
            <UploadDropzone onFileSelect={handleFileSelect} inputRef={fileInputRef} />
          </div>
        )}
      </div>
    </div>
  );
}
