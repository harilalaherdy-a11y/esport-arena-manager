/**
 * Adds an authorized domain to Firebase Authentication
 * using the Identity Toolkit REST API v2.
 *
 * Usage:
 *   node scripts/add-firebase-domain.mjs <domain> [path/to/service-account.json]
 *
 * Examples:
 *   node scripts/add-firebase-domain.mjs spock.replit.dev ./service-account.json
 *   GOOGLE_APPLICATION_CREDENTIALS=./sa.json node scripts/add-firebase-domain.mjs spock.replit.dev
 */

import { readFileSync } from "fs";
import { GoogleAuth } from "/home/runner/workspace/node_modules/.pnpm/google-auth-library@10.6.2/node_modules/google-auth-library/build/src/index.js";

const PROJECT_ID = "esport-mg";
const BASE_URL = "https://identitytoolkit.googleapis.com/admin/v2/projects";
const CONFIG_URL = `${BASE_URL}/${PROJECT_ID}/config`;

const domainToAdd = process.argv[2];
const serviceAccountPath = process.argv[3];

if (!domainToAdd) {
  console.error("Usage: node scripts/add-firebase-domain.mjs <domain> [service-account.json]");
  process.exit(1);
}

async function getAuthClient(serviceAccountPath) {
  const options = {
    scopes: ["https://www.googleapis.com/auth/cloud-platform"],
  };
  if (serviceAccountPath) {
    const keyFile = JSON.parse(readFileSync(serviceAccountPath, "utf8"));
    options.credentials = keyFile;
  }
  return new GoogleAuth(options);
}

async function main() {
  console.log(`\n🔐 Authentification avec Google Cloud...`);
  const auth = await getAuthClient(serviceAccountPath);
  const client = await auth.getClient();
  const token = await client.getAccessToken();
  const accessToken = token.token;

  console.log(`📥 Récupération de la config Firebase Auth actuelle...`);
  const getRes = await fetch(CONFIG_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!getRes.ok) {
    const err = await getRes.text();
    console.error("❌ Erreur lors de la lecture de la config:", err);
    process.exit(1);
  }

  const config = await getRes.json();
  const currentDomains = config.authorizedDomains || [];

  console.log(`\n📋 Domaines actuellement autorisés :`);
  currentDomains.forEach((d) => console.log(`   • ${d}`));

  if (currentDomains.includes(domainToAdd)) {
    console.log(`\n✅ "${domainToAdd}" est déjà dans la liste. Rien à faire.`);
    return;
  }

  const updatedDomains = [...currentDomains, domainToAdd];

  console.log(`\n➕ Ajout de "${domainToAdd}"...`);
  const patchRes = await fetch(`${CONFIG_URL}?updateMask=authorizedDomains`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ authorizedDomains: updatedDomains }),
  });

  if (!patchRes.ok) {
    const err = await patchRes.text();
    console.error("❌ Erreur lors de la mise à jour:", err);
    process.exit(1);
  }

  const updated = await patchRes.json();
  console.log(`\n✅ Succès ! Domaines autorisés maintenant :`);
  (updated.authorizedDomains || []).forEach((d) => console.log(`   • ${d}`));
}

main().catch((err) => {
  console.error("❌ Erreur inattendue:", err.message);
  process.exit(1);
});
