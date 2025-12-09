import { NextResponse } from "next/server";

const mock = Array.from({ length: 50 }).map((_, idx) => ({
  id: String(idx + 1),
  lead_email: `lead${idx + 1}@example.com`,
  campaign_name: idx % 2 === 0 ? "Campaign A" : "Campaign B",
  category: idx % 3 === 0 ? "positive" : undefined,
  received_at: new Date(Date.now() - idx * 60 * 60 * 1000).toISOString(),
  snippet: "Thanks for reaching out! Let's chat about this further next week."
}));

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page") ?? "0");
  const pageSize = 10;
  const start = page * pageSize;
  const items = mock.slice(start, start + pageSize);
  const hasMore = start + pageSize < mock.length;

  return NextResponse.json({ items, hasMore });
}

