import { NextRequest, NextResponse } from "next/server";
import { verifyFirebaseToken } from "@/backend/utils/verify-firebase-token";

export async function POST(request: NextRequest) {
  try {
    const decodedToken = await verifyFirebaseToken(
      request.headers.get("authorization")
    );

    return NextResponse.json({
      message: "Authentication successful.",
      user: {
        uid: decodedToken.uid,
        email: decodedToken.email ?? null,
        emailVerified: decodedToken.email_verified,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}
