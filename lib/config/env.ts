import "server-only";

function readEnv(name: string): string {
  const value = process.env[name];

  if (!value || value.trim().length === 0) {
    throw new Error(
      `Missing environment variable "${name}". Add it to .env.local (see .env.example for the full list).`,
    );
  }

  return value.trim();
}

export function getDatabaseUrl(): string {
  return readEnv("DATABASE_URL");
}

export function getBrevoConfig() {
  return {
    apiKey: readEnv("BREVO_API_KEY"),
    sender: {
      email: readEnv("BREVO_SENDER_EMAIL"),
      name: readEnv("BREVO_SENDER_NAME"),
    },
  };
}

export function getAdminCredentials() {
  return {
    username: readEnv("ADMIN_USERNAME"),
    passwordHash: readEnv("ADMIN_PASSWORD_HASH"),
  };
}

export function getAdminSessionSecret(): string {
  const configuredSecret = process.env.ADMIN_SESSION_SECRET?.trim();

  if (configuredSecret) {
    return configuredSecret;
  }

  // The password hash is already a server-only secret, so it is a safe fallback
  // when a dedicated session secret has not been configured.
  return `admin-session:${getAdminCredentials().passwordHash}`;
}

const DEFAULT_ADMIN_NOTIFICATION_EMAILS = [
  "festinacole373@gmail.com",
  "favmac007@gmail.com",
];

export function getAdminNotificationEmails(): string[] {
  const configured = process.env.ADMIN_NOTIFICATION_EMAILS?.trim();
  const values = configured
    ? configured.split(",")
    : DEFAULT_ADMIN_NOTIFICATION_EMAILS;
  const emails = new Map<string, string>();

  for (const value of values) {
    const email = value.trim();

    if (email.length > 0) {
      emails.set(email.toLowerCase(), email);
    }
  }

  return emails.size > 0
    ? Array.from(emails.values())
    : [...DEFAULT_ADMIN_NOTIFICATION_EMAILS];
}
