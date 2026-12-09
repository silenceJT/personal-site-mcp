import type { Metadata } from "next";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: `${profile.name}: MCP server`,
  description: `A read-only MCP server with ${profile.name}'s profile and work.`,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          lineHeight: 1.6,
          maxWidth: "40rem",
          margin: "0 auto",
          padding: "3rem 1.25rem",
          color: "#1a1a1a",
        }}
      >
        {children}
      </body>
    </html>
  );
}
