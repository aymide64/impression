import { NextRequest, NextResponse } from "next/server";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await verifyFirebaseToken(request.headers.get("authorization"));
    const { id } = await context.params;

    const { data: project, error: projectError } = await supabaseAdmin
      .from("projects")
      .select("id")
      .eq("id", id)
      .eq("owner_uid", user.uid)
      .maybeSingle();

    if (projectError) {
      return NextResponse.json({ error: "Unable to verify project." }, { status: 500 });
    }

    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const { data, error } = await supabaseAdmin
      .from("review_rounds")
      .select("*")
      .eq("project_id", id)
      .order("round_number", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Unable to retrieve review rounds." }, { status: 500 });
    }

    return NextResponse.json({ rounds: data });
  } catch {
    return NextResponse.json({ error: "Invalid or expired authentication token." }, { status: 401 });
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = await verifyFirebaseToken(request.headers.get("authorization"));
    const { id } = await context.params;

    const { data: project, error: projectError } = await supabaseAdmin
      .from("projects")
      .select("id")
      .eq("id", id)
      .eq("owner_uid", user.uid)
      .maybeSingle();

    if (projectError) {
      return NextResponse.json({ error: "Unable to verify project." }, { status: 500 });
    }

    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const { data: round, error } = await supabaseAdmin.rpc(
      "create_next_review_round",
      {
        p_project_id: id,
      }
    );

    if (error || !round) {
      console.error("Review round creation failed:", error?.message);

      return NextResponse.json(
        { error: "Unable to create review round. Please retry." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Review round created successfully.", round },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid or expired authentication token." }, { status: 401 });
  }
}
