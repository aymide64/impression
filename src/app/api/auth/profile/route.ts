import { NextRequest, NextResponse } from "next/server";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const decodedToken = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    const { data, error } = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          firebase_uid: decodedToken.uid,
          email: decodedToken.email ?? null,
          display_name: decodedToken.name ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "firebase_uid" }
      )
      .select("firebase_uid, email, display_name, created_at")
      .single();

    if (error) {
      console.error("Profile synchronization failed:", error.message);
      return NextResponse.json(
        { error: "Unable to synchronize user profile." },
        { status: 500 }
      );
    }

    return NextResponse.json({ profile: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}
