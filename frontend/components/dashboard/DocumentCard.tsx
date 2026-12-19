"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Calendar,
  MoreVertical,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { motion } from "framer-motion";
import { DocumentRecord } from "@/types/document";
import { formatFileSize } from "@/services/documentService";
import { FileTypeIcon } from "@/components/upload/FileTypeIcon";

interface DocumentCardProps {
  document: DocumentRecord;
  viewMode?: "grid" | "list";
}

export function DocumentCard({ document, viewMode = "grid" }: DocumentCardProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.document.addEventListener("mousedown", handleOutside);
    return () => window.document.removeEventListener("mousedown", handleOutside);
  }, []);

  const formattedDate = new Date(document.uploadedAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(document.documentId);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setMenuOpen(false);
    }, 1200);
  };

  if (viewMode === "list") {
    return (
      <div
        onClick={() => router.push(`/workspace/${document.documentId}`)}
        className="group flex items-center justify-between gap-4 rounded-2xl bg-[#F7F7F8] px-5 py-4 transition-colors hover:bg-[#EFEFEF] cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <FileTypeIcon extension={document.fileType} className="w-5 h-5" />
          <div className="min-w-0 flex-1">
            <p
              className="text-sm font-medium text-[#0D0D0D] break-words"
              title={document.fileName}
            >
              {document.fileName}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#6E6E80]">
              <span className="font-mono text-[11px] uppercase">
                {document.fileType.replace(".", "")}
              </span>
              {document.fileSize !== undefined && (
                <>
                  <span>·</span>
                  <span>{formatFileSize(document.fileSize)}</span>
                </>
              )}
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formattedDate}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/workspace/${document.documentId}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#0D0D0D] transition-colors group-hover:bg-[#0D0D0D] group-hover:text-white"
          >
            Open
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.16 }}
      onClick={() => router.push(`/workspace/${document.documentId}`)}
      className="group relative flex flex-col justify-between rounded-2xl bg-[#F7F7F8] p-5 transition-colors hover:bg-[#EFEFEF] cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <FileTypeIcon extension={document.fileType} className="w-5 h-5" />
          <div className="min-w-0">
            <h3
              className="text-sm font-medium leading-snug text-[#0D0D0D] line-clamp-2 break-words"
              title={document.fileName}
            >
              {document.fileName}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6E6E80]">
              <span className="font-mono uppercase">
                {document.fileType.replace(".", "")}
              </span>
              {document.fileSize !== undefined && (
                <>
                  <span>·</span>
                  <span>{formatFileSize(document.fileSize)}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* More options menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            aria-label="Document options"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((o) => !o);
            }}
            className="rounded-lg p-1 text-[#6E6E80] transition-colors hover:bg-white hover:text-[#0D0D0D]"
          >
            <MoreVertical className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 z-20 mt-1 w-44 rounded-xl border border-[#E5E5E5] bg-white p-1 shadow-lg"
            >
              <Link
                href={`/workspace/${document.documentId}`}
                className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#0D0D0D] hover:bg-[#F7F7F8]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#6E6E80]" />
                Open in Workspace
              </Link>
              <button
                type="button"
                onClick={handleCopyId}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#0D0D0D] hover:bg-[#F7F7F8]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#0D0D0D]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#6E6E80]" />
                )}
                {copied ? "Copied ID" : "Copy Document ID"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between pt-3 border-t border-[#E5E5E5]/70">
        <span className="inline-flex items-center gap-1 text-[11px] text-[#6E6E80]">
          <Calendar className="h-3 w-3" />
          {formattedDate}
        </span>
        <Link
          href={`/workspace/${document.documentId}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0D0D0D]"
        >
          Open
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </motion.div>
  );
}
