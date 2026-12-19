"use client";

import React, { useEffect, useRef, useState } from "react";
import { Upload, Sparkles, FileCheck, Loader2, AlertCircle } from "lucide-react";
import { DocumentRecord } from "@/types/document";
import { getUserDocuments } from "@/services/documentService";
import { useAuth } from "@/context/AuthContext";
import { BlurText } from "@/components/ui/BlurText";
import { Navbar, NavSection } from "@/components/dashboard/Navbar";
import { DocumentStats } from "@/components/dashboard/DocumentStats";
import { DocumentUpload } from "@/components/upload/DocumentUpload";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { RecentActivity } from "@/components/dashboard/RecentActivity";

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user?.id) {
      setDocuments([]);
      setDocumentsError(null);
      setIsLoadingDocuments(false);
      return;
    }

    const numericUserId = Number(user.id);
    if (!Number.isInteger(numericUserId) || numericUserId <= 0) return;

    let cancelled = false;
    setIsLoadingDocuments(true);
    setDocumentsError(null);

    getUserDocuments(numericUserId)
      .then((fetchedDocs) => {
        if (!cancelled) {
          setDocuments(fetchedDocs);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDocumentsError(
            err instanceof Error ? err.message : "Failed to load your documents."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingDocuments(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id]);

  const handleUploadSuccess = (doc: DocumentRecord) => {
    setDocuments((prev) => [doc, ...prev]);
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    if (section === "dashboard") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (section === "documents") {
      document.getElementById("my-documents")?.scrollIntoView({ behavior: "smooth" });
    } else if (section === "history") {
      const el = document.getElementById("recent-activity");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        document.getElementById("my-documents")?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 space-y-7">
        {/* Welcome + Compact Upload Split */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Welcome Hero (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/70 px-3 py-1 text-[11px] font-medium text-indigo-700">
                <Sparkles className="h-3 w-3" />
                AI Research Workspace
              </div>

              <BlurText
                text="Your knowledge, powered by AI."
                className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
              />

              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600">
                Upload your documents, ask questions, and turn information into insights.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleTriggerUpload}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 active:scale-[0.99]"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Document
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <FileCheck className="h-3.5 w-3.5 text-slate-400" />
                <span>PDF, DOCX &amp; TXT indexed for instant Q&amp;A</span>
              </div>
            </div>
          </div>

          {/* Right: Compact Upload Card (5 cols ≈ 40% width) */}
          <div className="lg:col-span-5">
            <DocumentUpload
              onUploadSuccess={handleUploadSuccess}
              fileInputRef={fileInputRef}
            />
          </div>
        </section>

        {/* Compact Statistics Row */}
        <DocumentStats documents={documents} />

        {/* Documents Loading / Error Feedback */}
        {isLoadingDocuments && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-2xs">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
            <span>Loading your documents...</span>
          </div>
        )}

        {documentsError && (
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{documentsError}</span>
          </div>
        )}

        {/* My Documents Section */}
        <DocumentGrid documents={documents} onTriggerUpload={handleTriggerUpload} />

        {/* Recent Activity (only rendered when real backend conversations exist) */}
        <RecentActivity />
      </main>
    </div>
  );
}
