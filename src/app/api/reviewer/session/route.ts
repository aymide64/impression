import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  SESSION_DURATION,
  createReviewerSession,
  verifyReviewerSession,
} from "@/backend/utils/reviewer-session";

export async function POST(request: NextRequest) {
  try {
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

    const existingSession = verifyReviewerSession(
      request.cookies.get(COOKIE_NAME)?.value
    );

    if (existingSession) {
      return NextResponse.json({
        message: "Reviewer session is already active.",
      });
    }

    const token = createReviewerSession();
    const response = NextResponse.json({
      message: "Reviewer session created successfully.",
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to create reviewer session." },
      { status: 500 }
    );
  }
}
