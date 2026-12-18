import "server-only";

import { adminAuth } from "@/lib/firebase/admin";
import type { DecodedIdToken } from "firebase-admin/auth";

export async function verifyFirebaseToken(
  authorization: string | null
): Promise<DecodedIdToken> {
  if (!authorization?.startsWith("Bearer ")) {
    throw new Error("UNAUTHORIZED");
  }

  const token = authorization.slice(7);

  if (!token) {
    throw new Error("UNAUTHORIZED");
  }

  try {
    return await adminAuth.verifyIdToken(token);
  } catch {
    throw new Error("UNAUTHORIZED");
  }
}
