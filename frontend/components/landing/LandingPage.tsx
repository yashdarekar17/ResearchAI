"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  Sparkles,
  UploadCloud,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { BlurText } from "@/components/ui/BlurText";

const STORIES = [
  {
    image: "/images/story-literature.svg",
    title: "Using ResearchAI to distill dense academic papers",
    category: "Literature Review",
  },
  {
    image: "/images/story-synthesis.svg",
    title: "Instant semantic indexing across PDF, DOCX, and TXT",
    category: "Document Engine",
  },
  {
    image: "/images/story-teams.svg",
    title: "Grounded Q&A built for modern research teams",
    category: "R&D Workspace",
  },
];

const CAPABILITIES = [
  {
    tag: "Ingestion",
    title: "Multi-format document indexing",
    description:
      "Drop in PDFs, Word documents, or plain text files. Content is chunked and indexed for fast semantic retrieval.",
  },
  {
    tag: "Synthesis",
    title: "Answers grounded in your sources",
    description:
      "Ask complex questions across dense reports and receive structured, readable responses tied to your uploaded file.",
  },
  {
    tag: "Continuity",
    title: "Persistent research threads",
    description:
      "Return to any document conversation anytime with full message history preserved in your workspace.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Upload your source",
    detail: "Select any PDF, DOCX, or TXT file from your computer.",
  },
  {
    step: "02",
    title: "Ask in plain language",
    detail: "Summarize chapters, extract takeaways, or clarify dense sections.",
  },
  {
    step: "03",
    title: "Iterate & refine",
    detail: "Follow up in a focused thread with Markdown-formatted answers.",
  },
];

export function LandingPage() {
  const router = useRouter();

  const handleUploadRedirect = () => {
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-white text-[#0D0D0D] flex flex-col">
      {/* Minimal OpenAI-style Header */}
      <header className="sticky top-0 z-40 border-b border-[#ECECEC] bg-white/90 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-8xl grid-cols-2 md:grid-cols-3 items-center px-4 sm:px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5 group justify-self-start">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D0D0D] text-white transition-transform group-hover:scale-105">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
              ResearchAI
            </span>
          </Link>

          <nav
            className="hidden md:flex items-center justify-center gap-8 text-[13px] font-medium text-[#6E6E80]"
            aria-label="Landing Navigation"
          >
            <a href="#capabilities" className="hover:text-[#0D0D0D] transition-colors">
              Capabilities
            </a>
            <a href="#preview" className="hover:text-[#0D0D0D] transition-colors">
              Workspace
            </a>
            <a href="#workflow" className="hover:text-[#0D0D0D] transition-colors">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2.5 justify-self-end">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#2A2A2A]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Centered Hero */}
        <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10 pt-16 pb-14 sm:pt-24 sm:pb-20 text-center">
          <div className="mx-auto max-w-3xl">
            <BlurText
              text="Research, distilled into clear answers."
              className="justify-center text-4xl sm:text-5xl lg:text-[60px] font-medium tracking-[-0.035em] leading-[1.06] text-[#0D0D0D]"
            />

            <p className="mx-auto mt-5 max-w-xl text-[15px] sm:text-[18px] leading-relaxed text-[#5D5D67]">
              Upload papers, reports, and notes. Ask questions in plain language and get fast, structured insights grounded in your documents.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleUploadRedirect}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2A2A]"
              >
                Upload document
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-6 py-3 text-[13px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F7F7F8]"
              >
                Sign in to workspace
              </Link>
            </div>
          </div>

          {/* Interactive Upload Prompt Box (routes to /login on click) */}
          <div className="mx-auto mt-12 max-w-2xl">
            <button
              type="button"
              onClick={handleUploadRedirect}
              className="group w-full rounded-3xl border border-[#E5E5E5] bg-[#F7F7F8] p-4 sm:p-5 text-left transition-colors hover:bg-[#EFEFEF]"
            >
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D9D9E3] bg-white px-6 py-8 text-center transition-colors group-hover:border-[#0D0D0D]/40">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F7F8] text-[#0D0D0D] transition-colors group-hover:bg-[#0D0D0D] group-hover:text-white">
                  <UploadCloud className="h-4 w-4" />
                </div>
                <p className="text-sm font-medium text-[#0D0D0D]">
                  Click to upload a document and start researching
                </p>
                <p className="mt-1 text-xs text-[#6E6E80]">
                  Supports PDF, DOCX, and TXT · Sign in required to index files
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* OpenAI-style Stories Image Cards */}
        <section
          id="stories"
          className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10 py-14 border-t border-[#ECECEC]"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
              Stories
            </h2>
            <button
              type="button"
              onClick={handleUploadRedirect}
              className="text-xs font-medium text-[#5D5D67] hover:text-[#0D0D0D] transition-colors"
            >
              View all
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STORIES.map((story) => (
              <button
                key={story.title}
                type="button"
                onClick={handleUploadRedirect}
                className="group text-left focus-visible:outline-none"
              >
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-[#F7F7F8]">
                  <img
                    src={story.image}
                    alt={story.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-4 text-[15px] font-medium leading-snug text-[#0D0D0D] group-hover:opacity-80 transition-opacity">
                  {story.title}
                </h3>
                <p className="mt-1 text-xs text-[#6E6E80]">{story.category}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Capabilities Bento */}
        <section
          id="capabilities"
          className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10 py-14 border-t border-[#ECECEC]"
        >
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
              Built for deep reading and fast synthesis
            </h2>
            <p className="mt-2 text-sm text-[#5D5D67]">
              Everything you need to move from raw files to verified understanding.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CAPABILITIES.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-3xl bg-[#F7F7F8] p-7 transition-colors hover:bg-[#EFEFEF]"
              >
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#6E6E80]">
                    {item.tag}
                  </span>
                  <h3 className="mt-3 text-lg font-medium tracking-[-0.015em] text-[#0D0D0D]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[#5D5D67]">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleUploadRedirect}
                  className="mt-8 inline-flex items-center gap-1 text-xs font-medium text-[#0D0D0D] hover:opacity-75 self-start"
                >
                  Try it now
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Workspace Visual Preview */}
        <section
          id="preview"
          className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10 py-14 border-t border-[#ECECEC]"
        >
          <div className="rounded-3xl bg-[#F7F7F8] p-6 sm:p-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#6E6E80]">
                Document Workspace
              </span>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
                A focused thread for every source
              </h2>
              <p className="text-[13px] leading-relaxed text-[#5D5D67]">
                Ask follow-up questions, request structured summaries, and keep every insight tied to the exact document you uploaded.
              </p>
              <ul className="space-y-2 pt-2 text-xs text-[#0D0D0D]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0D0D0D]" />
                  <span>One-click starter prompts for instant summaries</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0D0D0D]" />
                  <span>Clean Markdown tables, lists, and code blocks</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[#E5E5E5] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#ECECEC] pb-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0D0D0D]">
                  <FileText className="h-3.5 w-3.5 text-[#5D5D67]" />
                  <span>Q4_Market_Analysis.pdf</span>
                </div>
                <span className="font-mono text-[11px] text-[#6E6E80]">Indexed</span>
              </div>

              <div className="flex justify-end">
                <div className="rounded-3xl bg-[#F4F4F4] px-4 py-2.5 text-xs text-[#0D0D0D]">
                  Summarize the main risks highlighted in section 3.
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E5E5] text-[#0D0D0D]">
                  <MessageSquare className="h-3 w-3" />
                </span>
                <div className="text-xs leading-relaxed text-[#5D5D67] space-y-1.5">
                  <p className="text-[#0D0D0D] font-medium">Key risks from Section 3:</p>
                  <p>1. Supply-chain lead times remain 18% above baseline.</p>
                  <p>2. Enterprise procurement cycles lengthened in Q3.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section
          id="workflow"
          className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10 py-14 border-t border-[#ECECEC]"
        >
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#ECECEC]">
            {WORKFLOW_STEPS.map((item, idx) => (
              <div
                key={item.step}
                className={`${idx === 0 ? "sm:pr-8" : "sm:px-8"}`}
              >
                <span className="font-mono text-xs text-[#6E6E80]">{item.step}</span>
                <h3 className="mt-2 text-base font-medium text-[#0D0D0D]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#5D5D67]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10 py-16 border-t border-[#ECECEC] text-center">
          <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[#0D0D0D]">
            Start researching with your documents
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#5D5D67]">
            Sign in or create an account to upload your first file.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={handleUploadRedirect}
              className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2A2A]"
            >
              Upload document
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#ECECEC] py-8">
        <div className="mx-auto flex max-w-8xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 text-xs text-[#6E6E80]">
          <span>© 2026 ResearchAI · AI Document Research</span>
          <Link href="/login" className="hover:text-[#0D0D0D] transition-colors">
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
