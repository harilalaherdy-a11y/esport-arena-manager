import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import app from "../../artifacts/api-server/src/app";

const databaseUrl = defineSecret("DATABASE_URL");
const corsOrigin = defineSecret("CORS_ORIGIN");

export const api = onRequest({ secrets: [databaseUrl, corsOrigin] }, app);
