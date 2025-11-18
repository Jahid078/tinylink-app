import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(_req, { params }) {
  const { code } = params;

  try {
    const res = await query(
      "SELECT target_url FROM links WHERE code = $1",
      [code]
    );

    if (res.rowCount === 0) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const target = res.rows[0].target_url;

    // increment counts asynchronously (fire and forget best effort)
    query(
      `UPDATE links
       SET total_clicks = total_clicks + 1,
           last_clicked_at = NOW()
       WHERE code = $1`,
      [code]
    ).catch((err) => console.error("Failed to update click stats", err));

    return NextResponse.redirect(target, 302);
  } catch (err) {
    console.error("Redirect error", err);
    return new NextResponse("Server Error", { status: 500 });
  }
}
