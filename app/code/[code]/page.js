import { notFound } from "next/navigation";

async function fetchLink(code) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ""}/api/links/${code}`, {
    cache: "no-store"
  });

  if (!res.ok) {
    return null;
  }

  return res.json();
}

export default async function CodeStatsPage({ params }) {
  const { code } = params;
  const link = await fetchLink(code);

  if (!link) {
    notFound();
  }

  const created = link.createdAt ? new Date(link.createdAt) : null;
  const last = link.lastClickedAt ? new Date(link.lastClickedAt) : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="mb-4">
        <h1 className="text-xl font-semibold mb-1">Stats for code: {code}</h1>
        <p className="text-xs text-slate-400">
          Detailed view of a single short link.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-400 mb-1">Short URL</div>
          <div className="text-xs font-mono">
            {process.env.NEXT_PUBLIC_BASE_URL
              ? `${process.env.NEXT_PUBLIC_BASE_URL}/${link.code}`
              : `/${link.code}`}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-400 mb-1">Total clicks</div>
          <div className="text-lg font-semibold">
            {link.totalClicks ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-400 mb-1">
            Last clicked
          </div>
          <div className="text-xs">
            {last ? last.toLocaleString() : "Never"}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 mb-4">
        <div className="text-[11px] text-slate-400 mb-1">Target URL</div>
        <a
          href={link.targetUrl}
          target="_blank"
          rel="noreferrer"
          className="break-all text-xs"
        >
          {link.targetUrl}
        </a>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-400 mb-1">
            Created at
          </div>
          <div>{created ? created.toLocaleString() : "Unknown"}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-400 mb-1">
            Raw JSON (debug)
          </div>
          <pre className="text-[10px] whitespace-pre-wrap break-all text-slate-300">
            {JSON.stringify(link, null, 2)}
          </pre>
        </div>
      </div>

      <div className="mt-5">
        <a
          href="/"
          className="inline-flex items-center px-3 py-1.5 rounded-full border border-slate-700 text-[11px] hover:bg-slate-800"
        >
          ← Back to Dashboard
        </a>
      </div>
    </div>
  );
}
