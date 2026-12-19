"use client";

import React, { createContext, Suspense, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Library,
  Loader2,
  PanelLeft,
  Search,
  Sparkles,
  SquarePen,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  ConversationSummary,
  getUserConversations,
} from "@/services/documentService";

interface WorkspaceContextValue {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  refreshRecentChats: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceShell");
  }
  return ctx;
}

function WorkspaceShellInner({ children }: { children: React.ReactNode }) {
  const params = useParams<{ documentId?: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const documentId = params?.documentId ?? "";
  const activeConversationId = searchParams.get("conversationId");

  const [recentChats, setRecentChats] = useState<ConversationSummary[]>([]);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [chatSearch, setChatSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const loadRecentChats = useCallback(
    (showSpinner: boolean) => {
      if (!user?.id) {
        setRecentChats([]);
        return;
      }
      const activeUserId = Number(user.id);
      if (!Number.isInteger(activeUserId) || activeUserId <= 0) return;

      if (showSpinner) setIsLoadingChats(true);
      getUserConversations(activeUserId)
        .then((list) => setRecentChats(list))
        .catch(() => {
          if (showSpinner) setRecentChats([]);
        })
        .finally(() => {
          if (showSpinner) setIsLoadingChats(false);
        });
    },
    [user?.id]
  );

  useEffect(() => {
    loadRecentChats(true);
  }, [loadRecentChats]);

  const refreshRecentChats = useCallback(() => {
    loadRecentChats(false);
  }, [loadRecentChats]);

  const handleNewChat = () => {
    setMobileSidebarOpen(false);
    if (documentId) {
      router.push(`/workspace/${documentId}`);
    } else {
      router.push("/");
    }
  };

  const userInitial = user
    ? (user.name || user.email || "U").charAt(0).toUpperCase()
    : "U";

  const filteredChats = chatSearch.trim()
    ? recentChats.filter((c) =>
        c.title.toLowerCase().includes(chatSearch.trim().toLowerCase())
      )
    : recentChats;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F9F9F9] text-[#0D0D0D]">
      {/* Sidebar Top */}
      <div className="flex h-14 items-center justify-between px-3">
        <Link
          href="/"
          className="flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-[#EFEFEF] transition-colors"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0D0D0D] text-white">
            <Sparkles className="h-3 w-3" />
          </span>
          <span className="text-[14px] font-semibold tracking-[-0.02em]">
            ResearchAI
          </span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setMobileSidebarOpen(false);
          }}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-[#5D5D67] hover:bg-[#EFEFEF] hover:text-[#0D0D0D] transition-colors"
        >
          <PanelLeft className="hidden md:block h-4 w-4" />
          <X className="md:hidden h-4 w-4" />
        </button>
      </div>

      {/* Primary Sidebar Actions */}
      <div className="px-2.5 space-y-0.5">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-[#0D0D0D] hover:bg-[#EFEFEF] transition-colors"
        >
          <SquarePen className="h-4 w-4 text-[#5D5D67]" />
          <span>New chat</span>
        </button>

        <Link
          href="/"
          onClick={() => setMobileSidebarOpen(false)}
          className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-[#0D0D0D] hover:bg-[#EFEFEF] transition-colors"
        >
          <Library className="h-4 w-4 text-[#5D5D67]" />
          <span>Library</span>
        </Link>
      </div>

      {/* Search Chats */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E80]" />
          <input
            type="text"
            value={chatSearch}
            onChange={(e) => setChatSearch(e.target.value)}
            placeholder="Search chats"
            className="w-full rounded-xl border border-[#E5E5E5] bg-white py-1.5 pl-8 pr-2.5 text-xs text-[#0D0D0D] placeholder:text-[#6E6E80] focus:border-[#0D0D0D] focus:outline-none"
          />
        </div>
      </div>

      {/* Recent Chats List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2">
        <p className="px-2.5 pb-1.5 text-[11px] font-medium text-[#6E6E80]">
          Recent chats
        </p>

        {isLoadingChats ? (
          <div className="flex items-center gap-2 px-2.5 py-2 text-xs text-[#6E6E80]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Loading...</span>
          </div>
        ) : filteredChats.length === 0 ? (
          <p className="px-2.5 py-2 text-xs text-[#6E6E80]">
            {chatSearch ? "No matching chats" : "No recent chats yet"}
          </p>
        ) : (
          <div className="space-y-0.5">
            {filteredChats.map((conv) => {
              const isActive = conv.id === activeConversationId;
              return (
                <Link
                  key={conv.id}
                  href={`/workspace/${conv.document_id}?conversationId=${conv.id}`}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`block truncate rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                    isActive
                      ? "bg-[#EAEAEA] font-medium text-[#0D0D0D]"
                      : "text-[#3F3F46] hover:bg-[#EFEFEF]"
                  }`}
                  title={conv.title}
                >
                  {conv.title}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom User Profile */}
      {user && (
        <div className="border-t border-[#ECECEC] p-2.5">
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-1.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0D0D0D] text-[11px] font-medium text-white">
              {userInitial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[#0D0D0D]">
                {user.name || "Researcher"}
              </p>
              <p className="truncate text-[11px] text-[#6E6E80]">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <WorkspaceContext.Provider
      value={{
        sidebarOpen,
        setSidebarOpen,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        refreshRecentChats,
      }}
    >
      <div className="h-screen flex bg-white text-[#0D0D0D] overflow-hidden">
        {/* Desktop Persistent Left Sidebar */}
        {sidebarOpen && (
          <aside className="hidden md:block w-64 shrink-0 border-r border-[#ECECEC] h-full">
            {sidebarContent}
          </aside>
        )}

        {/* Mobile Drawer Sidebar */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/25"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <aside className="relative z-10 w-64 max-w-[80vw] h-full border-r border-[#ECECEC] bg-[#F9F9F9]">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Right Chat Pane */}
        <div className="flex-1 flex flex-col min-w-0 h-full">{children}</div>
      </div>
    </WorkspaceContext.Provider>
  );
}

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="h-screen bg-white flex items-center justify-center text-[13px] text-[#5D5D67]">
          Loading workspace...
        </div>
      }
    >
      <WorkspaceShellInner>{children}</WorkspaceShellInner>
    </Suspense>
  );
}
