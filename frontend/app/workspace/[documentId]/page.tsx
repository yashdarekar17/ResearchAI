"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUp,
  FileText,
  Loader2,
  LogIn,
  MessageSquare,
  PanelLeft,
  SquarePen,
} from "lucide-react";
import {
  askDocumentQuestion,
  createConversation,
  getConversationMessages,
} from "@/services/documentService";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/components/workspace/WorkspaceShell";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  {
    title: "Summarize document",
    subtitle: "Get a concise overview of the main points",
    prompt: "Summarize the key points of this document.",
  },
  {
    title: "Key takeaways",
    subtitle: "Extract the most important findings and insights",
    prompt: "List the key takeaways and important details from this document.",
  },
  {
    title: "Explain concepts",
    subtitle: "Break down complex sections in simple terms",
    prompt: "Explain the main concepts in this document in simple terms.",
  },
];

function WorkspaceContent() {
  const params = useParams<{ documentId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialConversationId = searchParams.get("conversationId");
  const documentId = params?.documentId ?? "";
  const { user, isLoading: authLoading } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(
    initialConversationId
  );
  const { sidebarOpen, setSidebarOpen, setMobileSidebarOpen, refreshRecentChats } =
    useWorkspace();
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setConversationId(initialConversationId);
    if (!initialConversationId) {
      setMessages([]);
      setError(null);
    }
  }, [initialConversationId]);

  useEffect(() => {
    if (!initialConversationId || !user?.id) return;

    const activeUserId = Number(user.id);
    if (!Number.isInteger(activeUserId) || activeUserId <= 0) return;

    let cancelled = false;
    setIsLoadingHistory(true);
    setError(null);

    getConversationMessages(initialConversationId, activeUserId)
      .then((stored) => {
        if (!cancelled) {
          setMessages(
            stored.map((m) => ({
              id: m.id,
              role: m.role,
              content: m.content,
            }))
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not load past messages for this conversation.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingHistory(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialConversationId, user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const submitQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isLoading || !documentId) return;

    if (!user) {
      setError("You must be signed in to ask questions. Please sign in first.");
      return;
    }

    const activeUserId = Number(user.id);
    if (!Number.isInteger(activeUserId) || activeUserId <= 0) {
      setError("Invalid user ID. Please log in again.");
      return;
    }

    setError(null);
    setInput("");
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const activeConvId =
        conversationId ||
        (await createConversation(activeUserId, documentId, question.slice(0, 60)));

      if (!conversationId) {
        setConversationId(activeConvId);
        refreshRecentChats();
      }

      const answer = await askDocumentQuestion(
        question,
        documentId,
        activeConvId,
        activeUserId
      );

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: answer,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to get an answer from the server. Please try again."
      );
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuestion(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitQuestion(input);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setConversationId(null);
    setError(null);
    setInput("");
    if (initialConversationId && documentId) {
      router.replace(`/workspace/${documentId}`);
    }
    textareaRef.current?.focus();
  };

  const shortDocId = documentId ? documentId.slice(0, 8) : "—";

  return (
    <>
      {/* Top Contextual Header (max-w-8xl) */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#ECECEC]">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="hidden md:inline-flex rounded-lg p-1.5 text-[#5D5D67] hover:bg-[#F7F7F8] hover:text-[#0D0D0D] transition-colors"
              >
                <PanelLeft className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open sidebar"
              className="md:hidden inline-flex rounded-lg p-1.5 text-[#5D5D67] hover:bg-[#F7F7F8] hover:text-[#0D0D0D] transition-colors"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <span className="text-[14px] font-medium text-[#0D0D0D] truncate">
              Document Chat
            </span>
            <span className="hidden sm:inline font-mono text-[11px] text-[#6E6E80] tabular-nums">
              · {shortDocId}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNewChat}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#0D0D0D] border border-[#E5E5E5] hover:bg-[#F7F7F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D] transition-colors text-[12px] font-medium"
          >
            <SquarePen className="h-3.5 w-3.5 text-[#5D5D67]" />
            <span>New chat</span>
          </button>
        </div>
      </header>

      {/* Scrollable Chat Body */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-10 h-full flex flex-col justify-between">
          {!authLoading && !user ? (
            <div className="my-auto mx-auto max-w-md w-full rounded-3xl bg-[#F7F7F8] p-8 text-center">
              <p className="text-[16px] font-medium text-[#0D0D0D]">Sign in required</p>
              <p className="mt-1 text-[13px] text-[#5D5D67]">
                Please sign in to create a conversation and ask questions about this document.
              </p>
              <Link
                href="/login"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#2A2A2A] transition-colors"
              >
                <LogIn className="h-4 w-4" />
                Sign in
              </Link>
            </div>
          ) : (
            <>
              <div className="flex-1 w-full max-w-4xl mx-auto py-6 flex flex-col gap-6">
                {isLoadingHistory ? (
                  <div className="flex-1 flex items-center justify-center py-12 text-[13px] text-[#5D5D67] gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-[#0D0D0D]" />
                    Loading conversation history...
                  </div>
                ) : messages.length === 0 ? (
                  <section
                    aria-label="Suggested prompts"
                    className="flex-1 flex flex-col items-center justify-center py-12 px-3 text-center"
                  >
                    <div
                      className="w-10 h-10 rounded-full bg-[#F7F7F8] text-[#0D0D0D] flex items-center justify-center mb-4"
                      aria-hidden="true"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#0D0D0D]">
                      Where should we begin?
                    </h1>
                    <p className="text-[13px] text-[#5D5D67] mt-2 max-w-md">
                      Ask a specific question, request a summary, or explore key concepts from document {shortDocId}.
                    </p>

                    {/* Starter Prompts */}
                    <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-2xl text-left">
                      {STARTER_PROMPTS.map((item) => (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => submitQuestion(item.prompt)}
                          className="p-4 rounded-2xl bg-[#F7F7F8] hover:bg-[#EFEFEF] transition-colors flex flex-col gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]"
                        >
                          <span className="text-[13px] font-medium text-[#0D0D0D]">
                            {item.title}
                          </span>
                          <span className="text-[12px] leading-[17px] text-[#5D5D67]">
                            {item.subtitle}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                ) : (
                  <section aria-label="Conversation" className="flex flex-col gap-6 py-2">
                    {messages.map((msg) =>
                      msg.role === "user" ? (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[85%] bg-[#F4F4F4] rounded-3xl px-5 py-3">
                            <p className="text-[14px] leading-[22px] text-[#0D0D0D] whitespace-pre-wrap">
                              {msg.content}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div key={msg.id} className="flex items-start gap-3.5">
                          {/* <span
                            className="w-7 h-7 rounded-full border border-[#E5E5E5] bg-white text-[#0D0D0D] flex items-center justify-center shrink-0 mt-0.5"
                            aria-hidden="true"
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </span> */}
                          <div className="flex-1 min-w-0 flex flex-col gap-2 pt-0.5">
                            <MarkdownRenderer content={msg.content} />
                            <div className="pt-2 flex items-center text-[#6E6E80]">
                              <span className="text-[11px] font-mono">
                                Grounded in {shortDocId}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {isLoading && (
                      <div className="flex items-start gap-3.5">
                        <span
                          className="w-7 h-7 rounded-full border border-[#E5E5E5] bg-white text-[#0D0D0D] flex items-center justify-center shrink-0 mt-0.5"
                          aria-hidden="true"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </span>
                        <div className="inline-flex items-center gap-2 py-1 text-[13px] text-[#5D5D67]">
                          <Loader2 className="h-4 w-4 animate-spin text-[#0D0D0D]" />
                          Thinking...
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {error && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-[#DC2626]">
                    {error}
                  </div>
                )}

                <div ref={bottomRef} />
              </div>

              {/* Sticky Bottom Composer */}
              <form
                onSubmit={handleSend}
                className="sticky bottom-0 w-full max-w-4xl mx-auto pb-4 pt-2 bg-white"
              >
                <div className="bg-[#F4F4F4] rounded-3xl px-4 py-2.5 flex items-end gap-2 focus-within:ring-1 focus-within:ring-[#D9D9E3] transition-shadow">
                  <label htmlFor="chat-input" className="sr-only">
                    Ask a question about this document
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="chat-input"
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything about this document..."
                    disabled={isLoading}
                    className="flex-1 resize-none border-0 bg-transparent py-1.5 text-[#0D0D0D] placeholder:text-[#6E6E80] text-[14px] leading-[22px] focus:ring-0 focus:outline-none disabled:opacity-60 max-h-40"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    aria-label="Send message"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0D0D0D] text-white hover:bg-[#2A2A2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-center text-[11px] text-[#6E6E80]">
                  Answers are generated from your uploaded document. Press Enter to send.
                </p>
              </form>
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default function DocumentWorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-[13px] text-[#6F6F78]">
          Loading document chat...
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
