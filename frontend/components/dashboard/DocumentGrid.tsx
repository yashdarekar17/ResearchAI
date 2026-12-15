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
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            My Documents
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {documents.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-56 sm:flex-initial">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort documents"
              className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-7 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name">Name</option>
            </select>
          </div>

          {/* Grid / List Toggle */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "grid"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "list"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {documents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center shadow-2xs">
          <div className="mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
            <FileText className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            Your research workspace starts here.
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
            Upload your first document and start asking questions with AI.
          </p>
          {onTriggerUpload && (
            <button
              type="button"
              onClick={onTriggerUpload}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Document
            </button>
          )}
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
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
