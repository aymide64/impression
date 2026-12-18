import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { inspectProjectUrl, UrlInspectionError } from "@/backend/services/url-inspection.service";

const projectSchema = z.object({
  name: z.string().trim().min(2).max(100),
  url: z.string().url().max(2048).refine(
    (value) => ["http:", "https:"].includes(new URL(value).protocol),
    "Only HTTP and HTTPS URLs are allowed."
  ),
  projectType: z.enum([
    "Web App",
    "Portfolio",
    "Landing Page",
    "Prototype",
  ]),
  focusNote: z.string().trim().max(500).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const user = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const { data, error } = await supabaseAdmin
      .from("projects")
      .select("*")
      .eq("owner_uid", user.uid)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Projects retrieval failed:", error.message);
      return NextResponse.json(
        { error: "Unable to retrieve projects." },
        { status: 500 }
      );
    }

    return NextResponse.json({ projects: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const body = await request.json();
    const validation = projectSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid project details.", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { name, url, projectType, focusNote } = validation.data;
    let inspectedUrl;
    try {
      inspectedUrl = await inspectProjectUrl(url);
    } catch (error) {
      if (error instanceof UrlInspectionError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ error: "Unable to inspect project URL." }, { status: 400 });
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          firebase_uid: user.uid,
          email: user.email ?? null,
          display_name: user.name ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "firebase_uid" }
      );

    if (profileError) {
      console.error("Profile synchronization failed:", profileError.message);
      return NextResponse.json(
        { error: "Unable to prepare user profile." },
        { status: 500 }
      );
    }

    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 70) || "project";

    const slug = `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;

    const { data: project, error: projectError } = await supabaseAdmin
      .from("projects")
      .insert({
        owner_uid: user.uid,
        name,
        url: inspectedUrl.url,
        slug,
        project_type: projectType,
        focus_note: focusNote || null,
      })
      .select()
      .single();

    if (projectError || !project) {
      console.error("Project creation failed:", projectError?.message);
      return NextResponse.json(
        { error: "Unable to create project." },
        { status: 500 }
      );
    }

    const { data: round, error: roundError } = await supabaseAdmin
      .from("review_rounds")
      .insert({
        project_id: project.id,
        round_number: 1,
      })
      .select()
      .single();

    if (roundError || !round) {
      await supabaseAdmin
        .from("projects")
        .delete()
        .eq("id", project.id)
        .eq("owner_uid", user.uid);

      console.error("Initial review round creation failed:", roundError?.message);
      return NextResponse.json(
        { error: "Unable to initialize the project's review round." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Project created successfully.", project, round },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}

