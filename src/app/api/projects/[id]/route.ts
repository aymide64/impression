import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import {
  inspectProjectUrl,
  UrlInspectionError,
} from "@/backend/services/url-inspection.service";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const idSchema = z.string().uuid();

const updateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  url: z.string().url().max(2048).refine(
    (value) => ["http:", "https:"].includes(new URL(value).protocol),
    "Only HTTP and HTTPS URLs are allowed."
  ).optional(),
  projectType: z.enum([
    "Web App",
    "Portfolio",
    "Landing Page",
    "Prototype",
  ]).optional(),
  focusNote: z.string().trim().max(500).nullable().optional(),
  collectImpressions: z.boolean().optional(),
  requireGoogleToSubmit: z.boolean().optional(),
  publicProofEnabled: z.boolean().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  "Provide at least one field to update."
);

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const user = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const { id } = await context.params;

    if (!idSchema.safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid project ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("projects")
      .select("*")
      .eq("id", id)
      .eq("owner_uid", user.uid)
      .maybeSingle();

    if (error) {
      console.error("Project retrieval failed:", error.message);
      return NextResponse.json(
        { error: "Unable to retrieve project." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ project: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const user = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const { id } = await context.params;

    if (!idSchema.safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid project ID." },
        { status: 400 }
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
        {
          error: "Invalid project details.",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const input = validation.data;

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (input.name !== undefined) updates.name = input.name;
    if (input.projectType !== undefined) updates.project_type = input.projectType;
    if (input.focusNote !== undefined) updates.focus_note = input.focusNote;
    if (input.collectImpressions !== undefined) {
      updates.collect_impressions = input.collectImpressions;
    }
    if (input.requireGoogleToSubmit !== undefined) {
      updates.require_google_to_submit = input.requireGoogleToSubmit;
    }
    if (input.publicProofEnabled !== undefined) {
      updates.public_proof_enabled = input.publicProofEnabled;
    }

    if (input.url !== undefined) {
      try {
        const inspected = await inspectProjectUrl(input.url);
        updates.url = inspected.url;
      } catch (error) {
        if (error instanceof UrlInspectionError) {
          return NextResponse.json(
            { error: error.message },
            { status: 400 }
          );
        }

        return NextResponse.json(
          { error: "Unable to inspect project URL." },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabaseAdmin
      .from("projects")
      .update(updates)
      .eq("id", id)
      .eq("owner_uid", user.uid)
      .select()
      .maybeSingle();

    if (error) {
      console.error("Project update failed:", error.message);
      return NextResponse.json(
        { error: "Unable to update project." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Project updated successfully.",
      project: data,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const user = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const { id } = await context.params;

    if (!idSchema.safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid project ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("projects")
      .delete()
      .eq("id", id)
      .eq("owner_uid", user.uid)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Project deletion failed:", error.message);
      return NextResponse.json(
        { error: "Unable to delete project." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Project deleted successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}
