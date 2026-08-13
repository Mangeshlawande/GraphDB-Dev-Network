// lib/cognodb.ts
// Singleton CognoDB (openCypher over Bolt) driver, using the official
// Neo4j JavaScript driver. Credentials are read exclusively from
// environment variables — never hard-coded.

import neo4j, { Driver, Session, SessionMode } from "neo4j-driver";

let driver: Driver | null = null;

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Copy .env.example to .env.local and fill in your CognoDB credentials.`
    );
  }
  return value;
}

/**
 * Returns a lazily-initialized, process-wide CognoDB driver instance.
 * Reusing a single driver (rather than one per request) lets the
 * underlying connection pool be shared efficiently.
 */
export function getDriver(): Driver {
  if (driver) return driver;

  const uri = getRequiredEnv("COGNODB_URI");
  const username = getRequiredEnv("COGNODB_USERNAME");
  const password = getRequiredEnv("COGNODB_PASSWORD");

  driver = neo4j.driver(uri, neo4j.auth.basic(username, password), {
    maxConnectionLifetime: 3 * 60 * 60 * 1000,
    maxConnectionPoolSize: 50,
    connectionAcquisitionTimeout: 10_000,
  });

  return driver;
}

/**
 * Opens a session, runs `work`, and guarantees the session is closed
 * afterwards — even if `work` throws. Use this instead of managing
 * sessions manually in route handlers.
 */
export async function withSession<T>(
  work: (session: Session) => Promise<T>,
  mode: SessionMode = neo4j.session.READ
): Promise<T> {
  const session = getDriver().session({ defaultAccessMode: mode });
  try {
    return await work(session);
  } finally {
    await session.close();
  }
}

/** Verifies connectivity — useful for health checks and seed scripts. */
export async function verifyConnectivity(): Promise<void> {
  await getDriver().verifyConnectivity();
}

/** Closes the driver. Call this from scripts (e.g. scripts/seed.ts) on exit. */
export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close();
    driver = null;
  }
}
