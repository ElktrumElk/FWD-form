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
