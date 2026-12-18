import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import {
  COOKIE_NAME,
  verifyReviewerSession,
} from "@/backend/utils/reviewer-session";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const reviewSchema = z.object({
  uiScore: z.number().int().min(1).max(5),
  uxScore: z.number().int().min(1).max(5),
  functionalityScore: z.number().int().min(1).max(5),
  responsivenessScore: z.number().int().min(1).max(5),
  overallScore: z.number().int().min(1).max(5),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  stoodOut: z.string().trim().max(1000).nullable().optional(),
  toImprove: z.string().trim().max(1000).nullable().optional(),
  reviewerRole: z.string().trim().max(80).nullable().optional(),
  deviceType: z.enum(["Mobile", "Desktop", "Tablet"]).optional(),
});

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Reject cross-origin browser submissions.
    const origin = request.headers.get("origin");

    if (origin) {
      try {
        if (new URL(origin).origin !== request.nextUrl.origin) {
          return NextResponse.json(
            { error: "Cross-origin requests are not allowed." },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: "Invalid request origin." },
          { status: 403 }
        );
      }
    }

    const { slug } = await context.params;

    if (!slug || slug.length > 100) {
      return NextResponse.json(
        { error: "Invalid project identifier." },
        { status: 400 }
      );
    }

    const MAX_REVIEW_BODY_BYTES = 32 * 1024;
    const contentLength = request.headers.get("content-length");

    if (contentLength !== null) {
      if (!/^\d+$/.test(contentLength) || Number(contentLength) > MAX_REVIEW_BODY_BYTES) {
        return NextResponse.json(
          { error: "Request body is too large or invalid." },
          { status: 413 }
        );
      }
    }

    let body: unknown;

    try {
      const reader = request.body?.getReader();

      if (!reader) {
        return NextResponse.json(
          { error: "Request body is required." },
          { status: 400 }
        );
      }

      const chunks: Uint8Array[] = [];
      let totalBytes = 0;

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        totalBytes += value.byteLength;

        if (totalBytes > MAX_REVIEW_BODY_BYTES) {
          await reader.cancel();

          return NextResponse.json(
            { error: "Request body exceeds the 32 KB limit." },
            { status: 413 }
          );
        }

        chunks.push(value);
      }

      const bodyBytes = new Uint8Array(totalBytes);
      let offset = 0;

      for (const chunk of chunks) {
        bodyBytes.set(chunk, offset);
        offset += chunk.byteLength;
      }

      const bodyText = new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes);
      body = JSON.parse(bodyText);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const validation = reviewSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid review details.",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const input = validation.data;
    const authorization = request.headers.get("authorization");

    let firebaseUser = null;

    if (authorization) {
      try {
        firebaseUser = await verifyFirebaseToken(authorization);
      } catch {
        return NextResponse.json(
          { error: "Invalid or expired authentication token." },
          { status: 401 }
        );
      }
    }

    const { data: project, error: projectError } = await supabaseAdmin
      .from("projects")
      .select("id, collect_impressions, require_google_to_submit")
      .eq("slug", slug)
      .maybeSingle();

    if (projectError) {
      return NextResponse.json(
        { error: "Unable to retrieve project." },
        { status: 500 }
      );
    }

    if (!project) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    if (!project.collect_impressions) {
      return NextResponse.json(
        { error: "This project is not accepting reviews." },
        { status: 403 }
      );
    }

    if (project.require_google_to_submit && !firebaseUser) {
      return NextResponse.json(
        { error: "Google sign-in is required to submit this review." },
        { status: 401 }
      );
    }

    if (
      project.require_google_to_submit &&
      firebaseUser?.firebase.sign_in_provider !== "google.com"
    ) {
      return NextResponse.json(
        { error: "Google sign-in is required for this project." },
        { status: 403 }
      );
    }

    let reviewerKey: string;

    if (firebaseUser) {
      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .upsert(
          {
            firebase_uid: firebaseUser.uid,
            email: firebaseUser.email ?? null,
            display_name: firebaseUser.name ?? null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "firebase_uid" }
        );

      if (profileError) {
        console.error("Reviewer profile synchronization failed:", profileError.message);
        return NextResponse.json(
          { error: "Unable to prepare reviewer profile." },
          { status: 500 }
        );
      }

      reviewerKey = `firebase:${firebaseUser.uid}`;
    } else {
      const sessionId = verifyReviewerSession(
        request.cookies.get(COOKIE_NAME)?.value
      );

      if (!sessionId) {
        return NextResponse.json(
          { error: "A valid reviewer session is required." },
          { status: 401 }
        );
      }

      const sessionHash = createHash("sha256")
        .update(sessionId)
        .digest("hex");

      reviewerKey = `anonymous:${sessionHash}`;
    }

    const { data: round, error: roundError } = await supabaseAdmin
      .from("review_rounds")
      .select("id, round_number")
      .eq("project_id", project.id)
      .eq("status", "collecting")
      .order("round_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (roundError) {
      return NextResponse.json(
        { error: "Unable to retrieve active review round." },
        { status: 500 }
      );
    }

    if (!round) {
      return NextResponse.json(
        { error: "There is no active review round." },
        { status: 409 }
      );
    }

    const { data: impression, error: impressionError } = await supabaseAdmin.rpc(
      "submit_impression_with_tags",
      {
        p_round_id: round.id,
        p_reviewer_key: reviewerKey,
        p_reviewer_uid: firebaseUser?.uid ?? null,
        p_reviewer_role: input.reviewerRole ?? null,
        p_device_type: input.deviceType ?? null,
        p_ui_score: input.uiScore,
        p_ux_score: input.uxScore,
        p_functionality_score: input.functionalityScore,
        p_responsiveness_score: input.responsivenessScore,
        p_overall_score: input.overallScore,
        p_stood_out: input.stoodOut ?? null,
        p_to_improve: input.toImprove ?? null,
        p_is_verified: Boolean(firebaseUser),
        p_tags: [...new Set(input.tags)],
      }
    );

    if (impressionError || !impression) {
      console.error("Review submission failed:", impressionError?.message);
      return NextResponse.json(
        { error: "Unable to submit review." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Review submitted successfully.",
        impression,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Unexpected review submission error:", error);
    return NextResponse.json(
      { error: "Unable to process review submission." },
      { status: 500 }
    );
  }
}
