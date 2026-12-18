import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

type ImpressionRecord = {
  id: string;
  round_id: string;
  ui_score: number;
  ux_score: number;
  functionality_score: number;
  responsiveness_score: number;
  overall_score: number;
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

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { slug } = await context.params;

    if (!slug || slug.length > 150) {
      return NextResponse.json(
        { error: "Invalid project slug." },
        { status: 400 }
      );
    }

    const { data: project, error: projectError } = await supabaseAdmin
      .from("projects")
      .select("id, name, slug, project_type, public_proof_enabled")
      .eq("slug", slug)
      .eq("public_proof_enabled", true)
      .maybeSingle();

    if (projectError) {
      console.error("Public project lookup failed:", projectError.message);
      return NextResponse.json(
        { error: "Unable to retrieve project." },
        { status: 500 }
      );
    }

    if (!project) {
      return NextResponse.json(
        { error: "Public project not found." },
        { status: 404 }
      );
    }

    const { data: rounds, error: roundsError } = await supabaseAdmin
      .from("review_rounds")
      .select("id, round_number, created_at")
      .eq("project_id", project.id)
      .eq("status", "published")
      .order("round_number", { ascending: true });

    if (roundsError) {
      return NextResponse.json(
        { error: "Unable to retrieve published review rounds." },
        { status: 500 }
      );
    }

    const roundIds = (rounds ?? []).map((round) => round.id);
    let impressions: ImpressionRecord[] = [];

    if (roundIds.length > 0) {
      const pageSize = 1000;

      for (let start = 0; ; start += pageSize) {
        const { data, error } = await supabaseAdmin
          .from("impressions")
          .select("id, round_id, ui_score, ux_score, functionality_score, responsiveness_score, overall_score")
          .in("round_id", roundIds)
          .eq("is_excluded", false)
          .order("created_at", { ascending: false })
          .range(start, start + pageSize - 1);

        if (error) {
          return NextResponse.json(
            { error: "Unable to retrieve published reviews." },
            { status: 500 }
          );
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
          return NextResponse.json(
            { error: "Unable to retrieve published feedback tags." },
            { status: 500 }
          );
        }

        const batch = (data ?? []) as TagRecord[];
        tags.push(...batch);

        if (batch.length < pageSize) break;
      }
    }

    const tagCounts: Record<string, number> = {};

    for (const item of tags) {
      tagCounts[item.tag] = (tagCounts[item.tag] ?? 0) + 1;
    }

    const roundSummaries = (rounds ?? []).map((round) => {
      const roundReviews = impressions.filter(
        (item) => item.round_id === round.id
      );

      return {
        roundNumber: round.round_number,
        createdAt: round.created_at,
        reviewCount: roundReviews.length,
        averageScores: calculateAverages(roundReviews),
      };
    });

    return NextResponse.json({
      project: {
        name: project.name,
        slug: project.slug,
        projectType: project.project_type,
      },
      summary: {
        totalReviews: impressions.length,
        averageScores: calculateAverages(impressions),
      },
      popularTags: Object.entries(tagCounts)
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count),
      rounds: roundSummaries,
    });
  } catch (error) {
    console.error("Public project endpoint failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve public project information." },
      { status: 500 }
    );
  }
}
