import "./globals.css";

export const metadata = {
  title: "TinyLink - URL Shortener",
  description: "TinyLink - Simple URL shortener with stats"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/10 border border-sky-500/50 text-sky-300 text-sm font-bold">
                t
              </span>
              <div>
                <div className="text-sm font-semibold tracking-tight">
                  TinyLink
                </div>
                <div className="text-[11px] text-slate-400">
                  Minimal URL shortener with stats
                </div>
              </div>
            </div>
            <nav className="flex gap-3 text-xs text-slate-300">
              <a href="/" className="hover:text-sky-300">
                Dashboard
              </a>
              <a href="/healthz" className="hover:text-sky-300">
                Health
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline hover:text-sky-300"
              >
                GitHub
              </a>
            </nav>
          </div>
        </header>
        <main className="flex-1">
          {children}
        </main>
        <footer className="border-t border-slate-900 text-[11px] text-slate-500 py-3 mt-6">
          <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
            <span>TinyLink • Demo assignment</span>
            <span className="hidden sm:inline">
              Built with Next.js, Tailwind, Postgres
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
