"use client";

import { Files, FileText, FileSpreadsheet, FileType2 } from "lucide-react";
import { DocumentRecord } from "@/types/document";

interface DocumentStatsProps {
  documents: DocumentRecord[];
}

export function DocumentStats({ documents }: DocumentStatsProps) {
  const totalCount = documents.length;
  const pdfCount = documents.filter((d) => d.fileType === ".pdf").length;
  const docxCount = documents.filter((d) => d.fileType === ".docx").length;
  const txtCount = documents.filter((d) => d.fileType === ".txt").length;

  const stats = [
    {
      label: "Total Documents",
      value: totalCount,
      icon: Files,
      iconClass: "bg-indigo-50 text-indigo-600 border-indigo-100",
    },
    {
      label: "PDF Documents",
      value: pdfCount,
      icon: FileText,
      iconClass: "bg-rose-50 text-rose-600 border-rose-100",
    },
    {
      label: "Word Documents",
      value: docxCount,
      icon: FileSpreadsheet,
      iconClass: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      label: "Text Documents",
      value: txtCount,
      icon: FileType2,
      iconClass: "bg-slate-100 text-slate-700 border-slate-200",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs"
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${stat.iconClass}`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold leading-tight text-slate-900">
                {stat.value}
              </p>
              <p className="truncate text-xs text-slate-500">{stat.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
