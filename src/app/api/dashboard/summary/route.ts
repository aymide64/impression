import { NextRequest, NextResponse } from "next/server";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import { supabaseAdmin } from "@/lib/supabase/admin";

type ImpressionRecord = {
  overall_score: number;
  is_verified: boolean;
};

export async function GET(request: NextRequest) {
  try {
    const user = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const { data: projects, error: projectsError } = await supabaseAdmin
      .from("projects")
      .select("id, name, slug, project_type, created_at")
      .eq("owner_uid", user.uid)
      .order("created_at", { ascending: false });

    if (projectsError) {
      return NextResponse.json(
        { error: "Unable to retrieve dashboard projects." },
        { status: 500 }
      );
    }

    const projectList = projects ?? [];
    const projectIds = projectList.map((project) => project.id);

    let impressions: ImpressionRecord[] = [];
    let reviewCounts: Record<string, number> = {};

    if (projectIds.length > 0) {
      const { data: rounds, error: roundsError } = await supabaseAdmin
        .from("review_rounds")
        .select("id, project_id")
        .in("project_id", projectIds);

      if (roundsError) {
        return NextResponse.json(
          { error: "Unable to retrieve review rounds." },
          { status: 500 }
        );
      }

      const roundList = rounds ?? [];
      const roundIds = roundList.map((round) => round.id);
      const roundToProject = new Map(
        roundList.map((round) => [round.id, round.project_id])
      );

      if (roundIds.length > 0) {
        const pageSize = 1000;

        for (let start = 0; ; start += pageSize) {
          const { data, error } = await supabaseAdmin
            .from("impressions")
            .select("round_id, overall_score, is_verified")
            .in("round_id", roundIds)
            .eq("is_excluded", false)
            .range(start, start + pageSize - 1);

          if (error) {
            return NextResponse.json(
              { error: "Unable to retrieve dashboard reviews." },
              { status: 500 }
            );
          }

          const batch = data ?? [];

          for (const review of batch) {
            const projectId = roundToProject.get(review.round_id);

            if (projectId) {
              reviewCounts[projectId] = (reviewCounts[projectId] ?? 0) + 1;
            }
          }

          impressions.push(
            ...batch.map((review) => ({
              overall_score: review.overall_score,
              is_verified: review.is_verified,
            }))
          );

          if (batch.length < pageSize) break;
        }
      }
    }

    const totalReviews = impressions.length;
    const averageOverallScore = totalReviews
      ? impressions.reduce((sum, review) => sum + review.overall_score, 0) /
        totalReviews
      : 0;

    return NextResponse.json({
      summary: {
        totalProjects: projectList.length,
        totalReviews,
        averageOverallScore,
        verifiedReviews: impressions.filter((review) => review.is_verified).length,
        unverifiedReviews: impressions.filter((review) => !review.is_verified).length,
      },
      recentProjects: projectList.slice(0, 5).map((project) => ({
        ...project,
        reviewCount: reviewCounts[project.id] ?? 0,
      })),
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Invalid or expired authentication token." },
        { status: 401 }
      );
    }

    console.error("Dashboard summary failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve dashboard summary." },
      { status: 500 }
    );
  }
}
