import type { Metadata } from "next";
import "../globals.css";

// the admin pages are private: no search engines, no link previews
export const metadata: Metadata = {
  title: "Lamina admin",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-ink font-sans text-pearl antialiased">{children}</body>
    </html>
  );
}
