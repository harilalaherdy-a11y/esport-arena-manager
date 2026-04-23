import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

const rawCorsOrigin = process.env.CORS_ORIGIN;
const isProduction = process.env.NODE_ENV === "production";

function buildCorsOrigin(): cors.CorsOptions["origin"] {
  if (rawCorsOrigin) {
    const allowedOrigins = rawCorsOrigin
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    return (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin "${origin}" is not allowed`));
      }
    };
  }

  if (isProduction) {
    logger.warn(
      "CORS_ORIGIN is not configured — all cross-origin requests will be blocked in production. " +
        "Set CORS_ORIGIN to the Firebase Hosting URL (e.g. https://YOUR_PROJECT.web.app).",
    );
    return false;
  }

  return true;
}

app.use(
  cors({
    origin: buildCorsOrigin(),
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export default app;
