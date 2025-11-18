import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(_req, { params }) {
  const { code } = params;
  try {
    const res = await query(
      `SELECT code, target_url AS "targetUrl", total_clicks AS "totalClicks",
              last_clicked_at AS "lastClickedAt", created_at AS "createdAt"
       FROM links
       WHERE code = $1`,
      [code]
    );

    if (res.rowCount === 0) {
      return NextResponse.json(
        { error: "Link not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(res.rows[0]);
  } catch (err) {
    console.error("GET /api/links/:code error", err);
    return NextResponse.json(
      { error: "Failed to get stats" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req, { params }) {
  const { code } = params;
  try {
    const res = await query("DELETE FROM links WHERE code = $1", [code]);
    if (res.rowCount === 0) {
      return NextResponse.json(
        { error: "Link not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, code });
  } catch (err) {
    console.error("DELETE /api/links/:code error", err);
    return NextResponse.json(
      { error: "Failed to delete link" },
      { status: 500 }
    );
  }
}
