"use client";

import { X, Upload } from "lucide-react";
import { motion } from "framer-motion";
import { SupportedExtension } from "@/types/document";
import { formatFileSize } from "@/services/documentService";
import { FileTypeIcon } from "./FileTypeIcon";

interface SelectedFileCardProps {
  file: File;
  extension: SupportedExtension;
  onRemove: () => void;
  onUpload: () => void;
  disabled?: boolean;
}

export function SelectedFileCard({
  file,
  extension,
  onRemove,
  onUpload,
  disabled = false,
}: SelectedFileCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <FileTypeIcon extension={extension} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{file.name}</p>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <span className="uppercase font-medium text-slate-600">
                {extension.replace(".", "")}
              </span>
              <span>•</span>
              <span>{formatFileSize(file.size)}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label="Remove selected file"
          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
        >
          Cancel
        </button>
        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onUpload}
          disabled={disabled}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Upload className="h-4 w-4" />
          Upload Document
        </motion.button>
      </div>
    </motion.div>
  );
}
