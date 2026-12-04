#!/usr/bin/env node
import { hashPassword } from "../lib/auth/password-hash.mjs";

const password = process.argv.slice(2).join(" ");

if (!password) {
  console.error(
    'Usage: npm run admin:hash -- "your-admin-password"\n\n' +
      "This prints an ADMIN_PASSWORD_HASH value for .env.local.",
  );
  process.exit(1);
}

console.log("Add this line to .env.local (and to your production environment):");
console.log("");
console.log(`ADMIN_PASSWORD_HASH="${hashPassword(password)}"`);
console.log("");
console.log("Keep ADMIN_USERNAME and ADMIN_SESSION_SECRET private as well.");
