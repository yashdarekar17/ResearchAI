"use client";

import { FileText, FileType2, FileSpreadsheet } from "lucide-react";
import { SupportedExtension } from "@/types/document";

interface FileTypeIconProps {
  extension: SupportedExtension | string;
  className?: string;
}

export function FileTypeIcon({ extension, className = "w-6 h-6" }: FileTypeIconProps) {
  const ext = extension.toLowerCase();

  if (ext === ".pdf") {
    return (
      <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
        <FileText className={className} />
      </div>
    );
  }

  if (ext === ".docx") {
    return (
      <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shrink-0">
        <FileSpreadsheet className={className} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
      <FileType2 className={className} />
    </div>
  );
}
