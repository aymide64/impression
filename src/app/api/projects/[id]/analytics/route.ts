import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type ImpressionRecord = {
  id: string;
  round_id: string;
  ui_score: number;
  ux_score: number;
  functionality_score: number;
  responsiveness_score: number;
  overall_score: number;
  device_type: string | null;
  is_verified: boolean;
  created_at: string;
};

type TagRecord = {
  impression_id: string;
  tag: string;
};

function calculateAverages(records: ImpressionRecord[]) {
  const total = records.length;

  return {
    ui: total ? records.reduce((sum, item) => sum + item.ui_score, 0) / total : 0,
    ux: total ? records.reduce((sum, item) => sum + item.ux_score, 0) / total : 0,
    functionality: total ? records.reduce((sum, item) => sum + item.functionality_score, 0) / total : 0,
    responsiveness: total ? records.reduce((sum, item) => sum + item.responsiveness_score, 0) / total : 0,
    overall: total ? records.reduce((sum, item) => sum + item.overall_score, 0) / total : 0,
  };
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await verifyFirebaseToken(request.headers.get("authorization"));
    const { id } = await context.params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    }

    const { data: project, error: projectError } = await supabaseAdmin
      .from("projects")
      .select("id, name, slug, created_at")
      .eq("id", id)
      .eq("owner_uid", user.uid)
      .maybeSingle();

    if (projectError) {
      return NextResponse.json({ error: "Unable to retrieve project." }, { status: 500 });
    }

    if (!project) {
      return NextResponse.json({ error: "Project not found or access denied." }, { status: 404 });
    }

    const { data: rounds, error: roundsError } = await supabaseAdmin
      .from("review_rounds")
      .select("id, round_number, status, created_at")
      .eq("project_id", id)
      .order("round_number", { ascending: true });

    if (roundsError) {
      return NextResponse.json({ error: "Unable to retrieve review rounds." }, { status: 500 });
    }

    const roundIds = (rounds ?? []).map((round) => round.id);
    let impressions: ImpressionRecord[] = [];

    if (roundIds.length > 0) {
      const pageSize = 1000;

      for (let start = 0; ; start += pageSize) {
        const { data, error } = await supabaseAdmin
          .from("impressions")
          .select("id, round_id, ui_score, ux_score, functionality_score, responsiveness_score, overall_score, device_type, is_verified, created_at")
          .in("round_id", roundIds)
          .eq("is_excluded", false)
          .order("created_at", { ascending: false })
          .range(start, start + pageSize - 1);

        if (error) {
          return NextResponse.json({ error: "Unable to retrieve analytics data." }, { status: 500 });
        }

        const batch = (data ?? []) as ImpressionRecord[];
        impressions.push(...batch);

        if (batch.length < pageSize) break;
      }
    }

    const impressionIds = impressions.map((item) => item.id);
    let tags: TagRecord[] = [];

    if (impressionIds.length > 0) {
      const pageSize = 1000;

      for (let start = 0; ; start += pageSize) {
        const { data, error } = await supabaseAdmin
          .from("impression_tags")
          .select("impression_id, tag")
          .in("impression_id", impressionIds)
          .range(start, start + pageSize - 1);

        if (error) {
          return NextResponse.json({ error: "Unable to retrieve review tags." }, { status: 500 });
        }

        const batch = (data ?? []) as TagRecord[];
        tags.push(...batch);

        if (batch.length < pageSize) break;
      }
    }

    const deviceBreakdown: Record<string, number> = {};
    const tagBreakdown: Record<string, number> = {};

    for (const impression of impressions) {
      const device = impression.device_type ?? "Unknown";
      deviceBreakdown[device] = (deviceBreakdown[device] ?? 0) + 1;
    }

    for (const item of tags) {
      tagBreakdown[item.tag] = (tagBreakdown[item.tag] ?? 0) + 1;
    }

    const roundAnalytics = (rounds ?? []).map((round) => {
      const roundImpressions = impressions.filter((item) => item.round_id === round.id);

      return {
        id: round.id,
        roundNumber: round.round_number,
        status: round.status,
        createdAt: round.created_at,
        reviewCount: roundImpressions.length,
        averageScores: calculateAverages(roundImpressions),
      };
    });

    return NextResponse.json({
      project,
      summary: {
        totalReviews: impressions.length,
        verifiedReviews: impressions.filter((item) => item.is_verified).length,
        unverifiedReviews: impressions.filter((item) => !item.is_verified).length,
        averageScores: calculateAverages(impressions),
      },
      deviceBreakdown,
      tagBreakdown: Object.entries(tagBreakdown)
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count),
      rounds: roundAnalytics,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Invalid or expired authentication token." },
        { status: 401 }
      );
    }

    console.error("Project analytics failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve project analytics." },
      { status: 500 }
    );
  }
}
