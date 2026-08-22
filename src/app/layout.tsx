import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://miguelacm.es/tools/docker-compose-generator";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Docker Compose Generator — Free Online Tool", template: "%s | Docker Compose Generator" },
  description: "Build your local stack visually: PostgreSQL, MySQL, Redis, MongoDB, Nginx and your app in YAML.",
  authors: [{ name: "Miguel Ángel Colorado Marin", url: "https://miguelacm.es" }],
  creator: "Miguel Ángel Colorado Marin",
  openGraph: { title: "Docker Compose Generator — Free Online Tool", description: "Build your local stack visually: PostgreSQL, MySQL, Redis, MongoDB, Nginx and your app in YAML.", url: SITE_URL, siteName: "Docker Compose Generator — MACM", type: "website" },
  twitter: { card: "summary_large_image", title: "Docker Compose Generator — Free Online Tool", description: "Build your local stack visually: PostgreSQL, MySQL, Redis, MongoDB, Nginx and your app in YAML." },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="author" href="https://miguelacm.es" />
        <meta name="author" content="Miguel Ángel Colorado Marin" />
        <meta name="copyright" content="Miguel Ángel Colorado Marin — miguelacm.es" />
      </head>
      <body className="antialiased">
        {children}
        <footer className="pb-8 text-center text-xs text-text-muted/40">
          ⚡ by{" "}
          <a href="https://miguelacm.es" target="_blank" rel="noopener noreferrer" className="text-text-muted/60 transition-colors hover:text-text-muted underline-offset-2 hover:underline">MACM · miguelacm.es</a>
          {" · "}
          <a href="https://github.com/m-a-c-m/DockerComposeGenerator" target="_blank" rel="noopener noreferrer" className="text-text-muted/60 transition-colors hover:text-text-muted underline-offset-2 hover:underline">Open source</a>
        </footer>
      </body>
    </html>
  );
}
