"use client";

import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface UploadProgressProps {
  fileName: string;
  progress: number | null;
}

export function UploadProgress({ fileName, progress }: UploadProgressProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-6 text-center"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
      <p className="text-sm font-semibold text-slate-900">Uploading & processing document...</p>
      <p className="mt-1 truncate text-xs text-slate-500">{fileName}</p>

      {progress !== null && progress > 0 && (
        <div className="mx-auto mt-4 max-w-xs">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs font-medium text-indigo-700">{progress}%</p>
        </div>
      )}
    </motion.div>
  );
}
