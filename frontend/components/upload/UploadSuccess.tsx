"use client";

import Link from "next/link";
import { CheckCircle2, ArrowRight, Upload } from "lucide-react";
import { motion } from "framer-motion";

interface UploadSuccessProps {
  documentId: string;
  fileName: string;
  onUploadAnother: () => void;
}

export function UploadSuccess({
  documentId,
  fileName,
  onUploadAnother,
}: UploadSuccessProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22 }}
      className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">Document ready for research</p>
            <p className="mt-0.5 truncate text-xs text-slate-600">{fileName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onUploadAnother}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload another
          </button>
          <Link
            href={`/workspace/${documentId}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            Open Document
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
