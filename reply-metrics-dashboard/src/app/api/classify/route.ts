import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const n8nUrl = process.env.N8N_EXECUTE_URL; // points to Execute Workflow Trigger webhook

export async function POST(req: Request) {
  const body = await req.json();

  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  // Optional: team_id can come from header or body; enforce presence when auth is required.
  const teamId =
    (await req.headers.get("x-team-id")) ||
    (typeof body.team_id === "string" ? body.team_id : undefined);

  if (!n8nUrl) {
    // Fallback mock for local dev without n8n
    return NextResponse.json(
      {
        category: "meeting_ready",
        reason: "Lead asked to book next week",
        confidence: 0.86,
        follow_up_date: null,
        ...body,
        team_id: teamId
      },
      { status: 200 }
    );
  }

  const res = await fetch(n8nUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...body,
      team_id: teamId,
      user_email: user?.email
    })
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(
      { error: data?.message || "n8n classification failed" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

