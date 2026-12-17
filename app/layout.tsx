import type { Metadata } from "next";
import "@fontsource-variable/cormorant-garamond/index.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/oswald/index.css";
import "./globals.css";
import { p } from "@/lib/data";

export const metadata: Metadata = {
  title: p.name + " — " + p.role,
  description: p.intro,
  icons: {
    icon: [{ url: p.photo, type: "image/webp" }],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
