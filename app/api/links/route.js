import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { isValidUrl, isValidCode, generateCode } from "@/lib/validation";

export async function GET() {
  try {
    const res = await query(
      `SELECT code, target_url AS "targetUrl", total_clicks AS "totalClicks",
              last_clicked_at AS "lastClickedAt", created_at AS "createdAt"
       FROM links
       ORDER BY created_at DESC`
    );
    return NextResponse.json(res.rows);
  } catch (err) {
    console.error("GET /api/links error", err);
    return NextResponse.json(
      { error: "Failed to list links" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    let { url, code } = body;

    if (!url || !isValidUrl(url)) {
      return NextResponse.json(
        { error: "Please provide a valid http(s) URL." },
        { status: 400 }
      );
    }

    if (code && !isValidCode(code)) {
      return NextResponse.json(
        { error: "Code must match [A-Za-z0-9]{6,8}." },
        { status: 400 }
      );
    }

    if (!code) {
      // try generating a free code a few times
      for (let i = 0; i < 5; i++) {
        const candidate = generateCode(6);
        const existing = await query("SELECT 1 FROM links WHERE code = $1", [
          candidate
        ]);
        if (existing.rowCount === 0) {
          code = candidate;
          break;
        }
      }
      if (!code) {
        return NextResponse.json(
          { error: "Failed to generate a unique code. Try again." },
          { status: 500 }
        );
      }
    }

    try {
      const insert = await query(
        `INSERT INTO links (code, target_url)
         VALUES ($1, $2)
         RETURNING code, target_url AS "targetUrl",
                   total_clicks AS "totalClicks",
                   last_clicked_at AS "lastClickedAt",
                   created_at AS "createdAt"`,
        [code, url]
      );

      return NextResponse.json(insert.rows[0], { status: 201 });
    } catch (err) {
      // unique violation
      if (err && err.code === "23505") {
        return NextResponse.json(
          { error: "Code already exists. Choose another one." },
          { status: 409 }
        );
      }
      console.error("Insert error", err);
      return NextResponse.json(
        { error: "Failed to create link" },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("POST /api/links error", err);
    return NextResponse.json(
      { error: "Failed to create link" },
      { status: 500 }
    );
  }
}
