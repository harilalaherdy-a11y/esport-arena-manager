import { onRequest } from "firebase-functions/v2/https";
import app from "../../artifacts/api-server/src/app";

export const api = onRequest(app);
