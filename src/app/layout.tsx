import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

// Inter is the cross-platform fallback; on Apple devices the CSS stack puts
// SF Pro (-apple-system) first, so it renders as real San Francisco.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Claims Check — FDA/FTC pre-review",
  description:
    "Paste a label and marketing copy, get back a risk report that flags claims likely to trigger an FDA/FTC problem.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <header className="masthead">
          <div className="masthead-inner">
            <Link href="/" className="wordmark">
              Claims<span className="wordmark-accent">Check</span>
            </Link>
            <nav className="masthead-nav">
              <Link href="/" className="masthead-link">
                Check
              </Link>
              <Link href="/history" className="masthead-link">
                History
              </Link>
            </nav>
          </div>
        </header>

        {children}

        <footer className="site-footer">
          <p className="disclaimer">
            Claims Check is an automated pre-review to catch common problems early. It is{" "}
            <strong>not legal advice</strong> and is not a substitute for a qualified regulatory or
            legal professional before you launch.
          </p>
        </footer>
      </body>
    </html>
  );
}
