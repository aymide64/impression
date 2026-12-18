import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{ id: string; reviewId: string }>;
};

const updateSchema = z.object({
  isExcluded: z.boolean(),
});

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const user = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const { id, reviewId } = await context.params;

    if (
      !z.string().uuid().safeParse(id).success ||
      !z.string().uuid().safeParse(reviewId).success
    ) {
      return NextResponse.json(
        { error: "Invalid project or review ID." },
        { status: 400 }
      );
    }

    const { data: project, error: projectError } = await supabaseAdmin
      .from("projects")
      .select("id")
      .eq("id", id)
      .eq("owner_uid", user.uid)
      .maybeSingle();

    if (projectError) {
      return NextResponse.json(
        { error: "Unable to verify project ownership." },
        { status: 500 }
      );
    }

    if (!project) {
      return NextResponse.json(
        { error: "Project not found or access denied." },
        { status: 404 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const validation = updateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid moderation details." },
        { status: 400 }
      );
    }

    const { data: rounds, error: roundsError } = await supabaseAdmin
      .from("review_rounds")
      .select("id")
      .eq("project_id", id);

    if (roundsError) {
      return NextResponse.json(
        { error: "Unable to retrieve project review rounds." },
        { status: 500 }
      );
    }

    const roundIds = (rounds ?? []).map((round) => round.id);

    if (roundIds.length === 0) {
      return NextResponse.json(
        { error: "Review not found." },
        { status: 404 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("impressions")
      .update({
        is_excluded: validation.data.isExcluded,
        updated_at: new Date().toISOString(),
      })
      .eq("id", reviewId)
      .in("round_id", roundIds)
      .select("id, is_excluded, updated_at")
      .maybeSingle();

    if (error) {
      console.error("Review moderation failed:", error.message);
      return NextResponse.json(
        { error: "Unable to update review status." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Review not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Review moderation status updated.",
      review: data,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}
