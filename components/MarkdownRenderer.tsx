"use client";

import React, { lazy, Suspense } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm"; // Enables tables, strikethrough, and lists

const CodeBlock = lazy(() => import("@/components/CodeBlock"));

export default function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="prose max-w-none text-muted-foreground">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-3xl font-bold mt-2 text-foreground">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-2xl font-semibold mt-4 text-foreground">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xl font-semibold mt-3 text-foreground">{children}</h3>
          ),
          p: ({ children }) => <p className="text-foreground mt-2">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc list-inside">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside">{children}</ol>
          ),
          li: ({ children }) => <li className="ml-4">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-border pl-4 italic text-muted-foreground">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <table className="table-auto border-collapse w-full">
              {children}
            </table>
          ),
          th: ({ children }) => (
            <th className="border border-border px-4 py-2 bg-muted text-foreground">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border border-border px-4 py-2 text-foreground">{children}</td>
          ),

          // ✅ Fix: Detect Inline vs Block Code Properly
          code({ className, children }) {
            const isBlockCode = className && className.startsWith("language-");

            if (!isBlockCode) {
              // Inline Code Styling
              return (
                <code className="bg-muted text-foreground px-1 py-0.5 rounded text-sm">
                  {String(children)}
                </code>
              );
            }

            // Block Code Styling with Syntax Highlighting
            const language = className.replace("language-", "") || "text";
            const code = String(children).replace(/\n$/, "");
            return (
              <Suspense
                fallback={
                  <pre className="rounded-lg bg-gray-900 text-gray-100 p-4 overflow-auto text-sm">
                    <code>{code}</code>
                  </pre>
                }
              >
                <CodeBlock code={code} language={language} />
              </Suspense>
            );
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
