"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUp,
  FileText,
  Loader2,
  LogIn,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import {
  askDocumentQuestion,
  createConversation,
  getConversationMessages,
} from "@/services/documentService";
import { useAuth } from "@/context/AuthContext";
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
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setConversationId(initialConversationId);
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

  const userInitial = user
    ? (user.name || user.email || "U").charAt(0).toUpperCase()
    : "U";
  const shortDocId = documentId ? documentId.slice(0, 8) : "—";

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#18181B]">
      {/* Top Contextual Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E4E4E7]">
        <div className="max-w-[1080px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left: Back to Dashboard + Document Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-[13px] font-medium">Dashboard</span>
            </Link>

            <span className="h-4 w-px bg-[#E4E4E7] shrink-0" aria-hidden="true" />

            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-6 h-6 rounded bg-[#EEF2FF] text-[#3730A3] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <FileText className="h-3.5 w-3.5" />
              </span>
              <span className="text-[14px] font-medium text-[#18181B] truncate">
                Document Chat
              </span>
            </div>
          </div>

          {/* Right: Subtle Document ID & New Chat Action */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline font-mono text-[12px] text-[#6F6F78] tabular-nums">
              ID: {shortDocId}
            </span>
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-white text-[#18181B] border border-[#E4E4E7] hover:bg-[#F4F4F5] hover:border-[#D4D4D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] transition-colors text-[13px] font-medium"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#52525B]" />
              <span>New chat</span>
            </button>
          </div>
        </div>
      </header>

      {/* Focused Single-Column Chat Workspace */}
      <main className="flex-1 w-full max-w-[820px] mx-auto px-4 md:px-6 py-6 flex flex-col justify-between gap-4">
        {!authLoading && !user ? (
          <div className="my-auto rounded-md border border-[#E4E4E7] bg-white p-8 text-center">
            <p className="text-[16px] font-semibold text-[#18181B]">Sign in required</p>
            <p className="mt-1 text-[13px] text-[#6F6F78]">
              Please sign in to create a conversation and ask questions about this document.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-flex items-center gap-2 rounded bg-[#4F46E5] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#4338CA] transition-colors"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 flex-1">
              {/* Document Context Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#E4E4E7]">
                <div className="flex flex-col gap-1">
                  <h1 className="text-[16px] leading-[24px] tracking-[-0.01em] font-semibold text-[#18181B]">
                    Ask about this document
                  </h1>
                  <p className="text-[13px] leading-[18px] text-[#6F6F78]">
                    Answers are grounded in your indexed document (ID: {shortDocId})
                  </p>
                </div>
                <span className="self-start sm:self-auto px-2 py-1 rounded bg-[#F4F4F5] border border-[#E4E4E7] text-[12px] font-medium text-[#52525B]">
                  RAG Workspace
                </span>
              </div>

              {/* Empty State / Loading History */}
              {isLoadingHistory ? (
                <div className="flex-1 flex items-center justify-center py-12 text-[13px] text-[#6F6F78] gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#4F46E5]" />
                  Loading conversation history...
                </div>
              ) : messages.length === 0 ? (
                <section
                  aria-label="Suggested prompts"
                  className="flex-1 flex flex-col items-center justify-center py-8 px-3 text-center"
                >
                  <div
                    className="w-10 h-10 rounded-md bg-white border border-[#E4E4E7] text-[#52525B] flex items-center justify-center mb-4"
                    aria-hidden="true"
                  >
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <h2 className="text-[14px] font-medium text-[#18181B]">
                    Start exploring this document
                  </h2>
                  <p className="text-[13px] text-[#6F6F78] mt-1 max-w-md">
                    Ask a specific question, request a concise summary, or clarify a section from the file.
                  </p>

                  {/* Practical Starter Prompts */}
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2 w-full max-w-2xl text-left">
                    {STARTER_PROMPTS.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => submitQuestion(item.prompt)}
                        className="p-3 rounded-md bg-white border border-[#E4E4E7] hover:border-[#D4D4D8] hover:bg-[#F4F4F5] transition-colors flex flex-col gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                      >
                        <span className="text-[13px] font-medium text-[#18181B]">
                          {item.title}
                        </span>
                        <span className="text-[12px] leading-[17px] text-[#6F6F78]">
                          {item.subtitle}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : (
                /* Active Conversation Thread */
                <section aria-label="Conversation" className="flex flex-col gap-4 py-2">
                  {messages.map((msg) =>
                    msg.role === "user" ? (
                      <div key={msg.id} className="flex items-start gap-3">
                        <span
                          className="w-7 h-7 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] text-[#52525B] flex items-center justify-center shrink-0 mt-1 text-[12px] font-medium"
                          aria-hidden="true"
                        >
                          {userInitial}
                        </span>
                        <div className="flex-1 bg-[#F4F4F5] rounded-md px-4 py-3 border border-[#E4E4E7]">
                          <p className="text-[14px] leading-[20px] text-[#18181B] whitespace-pre-wrap">
                            {msg.content}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex items-start gap-3">
                        <span
                          className="w-7 h-7 rounded bg-[#EEF2FF] text-[#3730A3] flex items-center justify-center shrink-0 mt-1"
                          aria-hidden="true"
                        >
                          <FileText className="h-4 w-4" />
                        </span>
                        <div className="flex-1 bg-white rounded-md px-4 py-3 border border-[#E4E4E7] flex flex-col gap-2">
                          <MarkdownRenderer content={msg.content} />
                          <div className="pt-2 border-t border-[#E4E4E7] flex items-center justify-between text-[#6F6F78]">
                            <span className="text-[12px] font-medium">
                              Source: Document {shortDocId}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  )}

                  {isLoading && (
                    <div className="flex items-start gap-3">
                      <span
                        className="w-7 h-7 rounded bg-[#EEF2FF] text-[#3730A3] flex items-center justify-center shrink-0 mt-1"
                        aria-hidden="true"
                      >
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="flex-1 bg-white rounded-md px-4 py-3 border border-[#E4E4E7] inline-flex items-center gap-2 text-[13px] text-[#52525B]">
                        <Loader2 className="h-4 w-4 animate-spin text-[#4F46E5]" />
                        Thinking...
                      </div>
                    </div>
                  )}
                </section>
              )}

              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-[#DC2626]">
                  {error}
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Bottom Composer */}
            <form onSubmit={handleSend} className="sticky bottom-0 pt-2 bg-[#FAFAFA]">
              <div className="bg-white border border-[#E4E4E7] rounded-md p-2 focus-within:border-[#4F46E5] focus-within:ring-1 focus-within:ring-[#4F46E5] transition-colors">
                <label htmlFor="chat-input" className="sr-only">
                  Ask a question about this document
                </label>
                <textarea
                  ref={textareaRef}
                  id="chat-input"
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask a question or request an explanation..."
                  disabled={isLoading}
                  className="w-full resize-none border-0 bg-transparent px-2 py-1 text-[#18181B] placeholder:text-[#6F6F78] text-[14px] leading-[20px] focus:ring-0 focus:outline-none disabled:opacity-60"
                />
                <div className="flex items-center justify-between gap-3 pt-1.5 px-2 border-t border-[#E4E4E7]">
                  <span className="text-[12px] font-medium text-[#6F6F78]">
                    Press Enter to send · Shift + Enter for new line
                  </span>
                  <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-[#4F46E5] text-white hover:bg-[#4338CA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-[13px] font-medium"
                  >
                    <span>Ask</span>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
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
