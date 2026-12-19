"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { DocumentRecord } from "@/types/document";
import { getUserDocuments } from "@/services/documentService";
import { useAuth } from "@/context/AuthContext";
import { BlurText } from "@/components/ui/BlurText";
import { Navbar, NavSection } from "@/components/dashboard/Navbar";
import { DocumentStats } from "@/components/dashboard/DocumentStats";
import { DocumentUpload } from "@/components/upload/DocumentUpload";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { LandingPage } from "@/components/landing/LandingPage";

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

  if (authLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-[#0D0D0D]" />
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D]">
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">
        {/* Centered OpenAI-style Hero + Upload Surface */}
        <section className="pt-14 pb-12 sm:pt-20 sm:pb-16 text-center">
          <div className="mx-auto max-w-3xl">
            <BlurText
              text="What are you researching?"
              className="justify-center text-4xl sm:text-5xl lg:text-[54px] font-medium tracking-[-0.035em] leading-[1.08] text-[#0D0D0D]"
            />

            <p className="mx-auto mt-4 max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-[#5D5D67]">
              Upload any PDF, Word document, or text file to index it instantly and explore answers grounded in your sources.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleTriggerUpload}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2A2A]"
              >
                Upload document
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("documents")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-5 py-2.5 text-[13px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F7F7F8]"
              >
                Browse library
              </button>
            </div>
          </div>

          {/* Centered Interactive Upload Console */}
          <div className="mx-auto mt-10 max-w-2xl text-left">
            <DocumentUpload
              onUploadSuccess={handleUploadSuccess}
              fileInputRef={fileInputRef}
            />
          </div>
        </section>

        {/* Minimalist Hairline Statistics Strip */}
        <section className="border-y border-[#ECECEC] py-6">
          <DocumentStats documents={documents} />
        </section>

        <div className="py-12 space-y-14">
          {/* Documents Loading / Error Feedback */}
          {isLoadingDocuments && (
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#F7F7F8] px-4 py-3 text-xs text-[#5D5D67]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0D0D0D]" />
              <span>Loading your research library...</span>
            </div>
          )}

          {documentsError && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{documentsError}</span>
            </div>
          )}

          {/* My Documents Section */}
          <DocumentGrid documents={documents} onTriggerUpload={handleTriggerUpload} />

          {/* Recent Activity (only rendered when real backend conversations exist) */}
          <RecentActivity />
        </div>
      </main>
    </div>
  );
}
