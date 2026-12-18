import "server-only";

import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const encodedCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

if (!encodedCredentials) {
  throw new Error("Missing Firebase Admin credentials.");
}

const serviceAccount = JSON.parse(
  Buffer.from(encodedCredentials, "base64").toString("utf8")
);

const firebaseAdminApp = getApps().length
  ? getApp()
  : initializeApp({
      credential: cert(serviceAccount),
    });

export const adminAuth = getAuth(firebaseAdminApp);
