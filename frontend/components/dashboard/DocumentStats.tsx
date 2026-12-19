"use client";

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
    { label: "Total Documents", value: totalCount },
    { label: "PDF Files", value: pdfCount },
    { label: "Word Documents", value: docxCount },
    { label: "Text Files", value: txtCount },
  ];

  return (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#ECECEC]">
      {stats.map((stat) => (
        <div key={stat.label} className="text-center sm:px-6">
          <p className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#0D0D0D] tabular-nums">
            {stat.value}
          </p>
          <p className="mt-1 text-xs text-[#6E6E80]">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
