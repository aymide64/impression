import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  round: z.coerce.number().int().positive().optional(),
  includeExcluded: z.enum(["true", "false"]).default("false"),
});

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const user = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const { id } = await context.params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid project ID." },
        { status: 400 }
      );
    }

    const query = querySchema.safeParse({
      page: request.nextUrl.searchParams.get("page") ?? undefined,
      limit: request.nextUrl.searchParams.get("limit") ?? undefined,
      round: request.nextUrl.searchParams.get("round") ?? undefined,
      includeExcluded:
        request.nextUrl.searchParams.get("includeExcluded") ?? "false",
    });

    if (!query.success) {
      return NextResponse.json(
        { error: "Invalid query parameters." },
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
        { error: "Project not found." },
        { status: 404 }
      );
    }

    const { page, limit, round, includeExcluded } = query.data;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let reviewsQuery = supabaseAdmin
      .from("impressions")
      .select(
        "id, round_id, reviewer_role, device_type, ui_score, ux_score, functionality_score, responsiveness_score, overall_score, stood_out, to_improve, is_verified, is_excluded, created_at, updated_at, impression_tags(tag), review_rounds!inner(project_id, round_number)",
        { count: "exact" }
      )
      .eq("review_rounds.project_id", id)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (!includeExcluded || includeExcluded === "false") {
      reviewsQuery = reviewsQuery.eq("is_excluded", false);
    }

    if (round !== undefined) {
      reviewsQuery = reviewsQuery.eq("review_rounds.round_number", round);
    }

    const { data, error, count } = await reviewsQuery;

    if (error) {
      console.error("Review retrieval failed:", error.message);
      return NextResponse.json(
        { error: "Unable to retrieve reviews." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      reviews: data,
      pagination: {
        page,
        limit,
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Invalid or expired authentication token." },
        { status: 401 }
      );
    }

    console.error("Project reviews retrieval failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve project reviews." },
      { status: 500 }
    );
  }
}
