"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, ArrowUpRight, Clock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  ConversationSummary,
  getUserConversations,
} from "@/services/documentService";

export function RecentActivity() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user?.id) {
      setConversations([]);
      setLoaded(true);
      return;
    }

    let cancelled = false;
    getUserConversations(Number(user.id))
      .then((list) => {
        if (!cancelled) {
          setConversations(list.slice(0, 5));
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConversations([]);
          setLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Only render when real backend activity data exists
  if (!loaded || conversations.length === 0) {
    return null;
  }

  return (
    <section id="recent-activity" className="space-y-3">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-[#6E6E80]" />
        <h2 className="text-xl font-medium tracking-[-0.02em] text-[#0D0D0D]">
          Recent Conversations
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {conversations.map((conv) => (
          <Link
            key={conv.id}
            href={`/workspace/${conv.document_id}?conversationId=${conv.id}`}
            className="group flex items-center justify-between gap-3 rounded-2xl bg-[#F7F7F8] px-4 py-4 transition-colors hover:bg-[#EFEFEF]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0D0D0D]">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[#0D0D0D]">
                  {conv.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6E6E80]">
                  {new Date(conv.updated_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#6E6E80] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0D0D0D]" />
          </Link>
        ))}
      </div>
    </section>
  );
}
