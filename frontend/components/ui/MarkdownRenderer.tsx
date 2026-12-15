"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="text-[14px] leading-[22px] text-[#18181B] space-y-2.5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-[16px] font-semibold text-[#18181B] mt-3 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-[15px] font-semibold text-[#18181B] mt-3 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[14px] font-semibold text-[#18181B] mt-2.5 first:mt-0">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-[14px] leading-[22px] text-[#18181B]">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#18181B]">{children}</strong>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1.5 text-[#18181B]">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1.5 text-[#18181B]">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="text-[14px] leading-[21px] text-[#18181B]">{children}</li>
          ),
          code: ({ className, children }) => {
            const isBlock = Boolean(className);
            if (isBlock) {
              return (
                <code className="block overflow-x-auto rounded bg-[#F4F4F5] border border-[#E4E4E7] p-3 font-mono text-[12px] leading-[18px] text-[#18181B]">
                  {children}
                </code>
              );
            }
            return (
              <code className="rounded bg-[#F4F4F5] border border-[#E4E4E7] px-1.5 py-0.5 font-mono text-[12px] text-[#18181B]">
                {children}
              </code>
            );
          },
          pre: ({ children }) => <pre className="my-2">{children}</pre>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#4F46E5] pl-3 text-[#52525B] italic">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto border border-[#E4E4E7] rounded my-2">
              <table className="w-full text-left border-collapse text-[13px]">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#F4F4F5] border-b border-[#E4E4E7]">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 font-medium text-[#18181B]">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 text-[#52525B] border-t border-[#E4E4E7]">
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
