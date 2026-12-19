"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  LayoutGrid,
  List,
  Upload,
  FileText,
  ArrowUpDown,
} from "lucide-react";
import { DocumentRecord } from "@/types/document";
import { DocumentCard } from "./DocumentCard";

interface DocumentGridProps {
  documents: DocumentRecord[];
  onTriggerUpload?: () => void;
}

type SortOption = "newest" | "oldest" | "name";

export function DocumentGrid({ documents, onTriggerUpload }: DocumentGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? documents.filter((doc) => doc.fileName.toLowerCase().includes(query))
      : [...documents];

    filtered.sort((a, b) => {
      if (sortBy === "name") {
        return a.fileName.localeCompare(b.fileName);
      }
      const timeA = new Date(a.uploadedAt).getTime();
      const timeB = new Date(b.uploadedAt).getTime();
      return sortBy === "newest" ? timeB - timeA : timeA - timeB;
    });

    return filtered;
  }, [documents, searchQuery, sortBy]);

  return (
    <section id="my-documents" className="space-y-4">
      {/* Section Header + Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[#0D0D0D]">
            Library
          </h2>
          <span className="rounded-full bg-[#F7F7F8] px-2.5 py-0.5 text-xs font-medium text-[#6E6E80] tabular-nums">
            {documents.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-56 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E80]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search library..."
              className="w-full rounded-full border border-[#E5E5E5] bg-white py-1.5 pl-8.5 pr-3.5 text-xs text-[#0D0D0D] placeholder:text-[#6E6E80] focus:border-[#0D0D0D] focus:outline-none"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E80]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort documents"
              className="appearance-none rounded-full border border-[#E5E5E5] bg-white py-1.5 pl-8.5 pr-7 text-xs font-medium text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name">Name</option>
            </select>
          </div>

          {/* Grid / List Toggle */}
          <div className="inline-flex rounded-full border border-[#E5E5E5] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-full p-1.5 transition-colors ${viewMode === "grid"
                ? "bg-[#0D0D0D] text-white"
                : "text-[#6E6E80] hover:text-[#0D0D0D]"
                }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`rounded-full p-1.5 transition-colors ${viewMode === "list"
                ? "bg-[#0D0D0D] text-white"
                : "text-[#6E6E80] hover:text-[#0D0D0D]"
                }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {documents.length === 0 ? (
        <div className="rounded-3xl bg-[#F7F7F8] px-6 py-16 text-center">
          <div className="mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0D0D0D]">
            <FileText className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-medium text-[#0D0D0D]">
            No documents yet
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs text-[#6E6E80]">
            Upload your first document above to start asking questions.
          </p>
          {onTriggerUpload && (
            <button
              type="button"
              onClick={onTriggerUpload}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2A2A2A]"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload document
            </button>
          )}
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="rounded-2xl bg-[#F7F7F8] p-8 text-center text-xs text-[#6E6E80]">
          No documents match &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAndSorted.map((doc) => (
            <DocumentCard key={doc.documentId} document={doc} viewMode="grid" />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredAndSorted.map((doc) => (
            <DocumentCard key={doc.documentId} document={doc} viewMode="list" />
          ))}
        </div>
      )}
    </section>
  );
}
