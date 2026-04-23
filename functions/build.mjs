import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build as esbuild } from "esbuild";
import esbuildPluginPino from "esbuild-plugin-pino";
import { rm } from "node:fs/promises";

globalThis.require = createRequire(import.meta.url);

const functionsDir = path.dirname(fileURLToPath(import.meta.url));

async function buildFunctions() {
  const libDir = path.resolve(functionsDir, "lib");
  await rm(libDir, { recursive: true, force: true });

  await esbuild({
    entryPoints: [path.resolve(functionsDir, "src/index.ts")],
    platform: "node",
    bundle: true,
    format: "cjs",
    outdir: libDir,
    outExtension: { ".js": ".js" },
    logLevel: "info",
    external: [
      "firebase-admin",
      "firebase-functions",
      "*.node",
      "sharp",
      "better-sqlite3",
      "sqlite3",
      "canvas",
      "bcrypt",
      "argon2",
      "fsevents",
      "re2",
      "pg-native",
      "@google-cloud/*",
      "@firebase/*",
    ],
    sourcemap: "linked",
    plugins: [
      esbuildPluginPino({ transports: ["pino-pretty"] }),
    ],
  });

  console.log("Firebase Functions build complete → functions/lib/index.js");
}

buildFunctions().catch((err) => {
  console.error(err);
  process.exit(1);
});
