// scripts/test-connection.ts
// Verifies that COGNODB_URI / COGNODB_USERNAME / COGNODB_PASSWORD are
// set and that CognoDB Cloud is actually reachable with them — without
// touching any data. Run this before `npm run seed`, since seed clears
// the graph and you want to be sure you're pointed at the right
// instance with working credentials first.
//
// Usage: npm run test:connection

import "dotenv/config";
import neo4j from "neo4j-driver";

const REQUIRED_VARS = ["COGNODB_URI", "COGNODB_USERNAME", "COGNODB_PASSWORD"] as const;

function checkEnvVars(): boolean {
  console.log("1. Checking environment variables…");
  let allPresent = true;

  for (const name of REQUIRED_VARS) {
    const value = process.env[name];
    if (!value) {
      console.log(`   ✗ ${name} is not set`);
      allPresent = false;
    } else {
      const display = name === "COGNODB_PASSWORD" ? "•".repeat(8) : value;
      console.log(`   ✓ ${name} = ${display}`);
    }
  }

  if (!allPresent) {
    console.log(
      "\n   Missing variables. Copy .env.example to .env.local and fill in\n" +
        "   your real CognoDB Cloud credentials, then re-run this script:\n" +
        "     cp .env.example .env.local\n"
    );
  }

  return allPresent;
}

function checkPackages(): boolean {
  console.log("\n2. Checking required packages…");
  const required = ["neo4j-driver", "dotenv", "tsx"];
  let allOk = true;

  for (const pkg of required) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require.resolve(pkg);
      console.log(`   ✓ ${pkg} is installed`);
    } catch {
      console.log(`   ✗ ${pkg} is NOT installed — run: npm install`);
      allOk = false;
    }
  }

  return allOk;
}

async function checkConnectivity(): Promise<boolean> {
  console.log("\n3. Testing connection to CognoDB…");

  const uri = process.env.COGNODB_URI;
  const username = process.env.COGNODB_USERNAME;
  const password = process.env.COGNODB_PASSWORD;

  if (!uri || !username || !password) {
    console.log("   ✗ Skipped — environment variables missing (see step 1)");
    return false;
  }

  const driver = neo4j.driver(uri, neo4j.auth.basic(username, password), {
    connectionAcquisitionTimeout: 8_000,
  });

  try {
    const start = Date.now();
    await driver.verifyConnectivity();
    const ms = Date.now() - start;
    console.log(`   ✓ Connected to CognoDB in ${ms}ms`);

    const session = driver.session();
    try {
      const result = await session.run(
        "MATCH (n) RETURN count(n) AS nodeCount, labels(n) AS labels LIMIT 1"
      );
      const nodeCount = await session.run("MATCH (n) RETURN count(n) AS c");
      const count = nodeCount.records[0]?.get("c");
      const total = neo4j.isInt(count) ? count.toNumber() : Number(count ?? 0);
      console.log(`   ✓ Graph currently has ${total} node(s)`);
      if (total === 0) {
        console.log("     (empty — that's expected before you run `npm run seed`)");
      }
      void result;
    } finally {
      await session.close();
    }

    return true;
  } catch (error) {
    console.log("   ✗ Could not connect:");
    console.log(`     ${error instanceof Error ? error.message : String(error)}`);
    console.log(
      "\n   Common causes:\n" +
        "   - COGNODB_URI is wrong (check host, port, and scheme — bolt:// vs neo4j+s://)\n" +
        "   - Username or password is incorrect\n" +
        "   - Your network/firewall is blocking the Bolt port\n" +
        "   - The CognoDB instance isn't running or isn't accepting connections yet\n"
    );
    return false;
  } finally {
    await driver.close();
  }
}

async function main() {
  console.log("CognoDB Developer Network — connection check\n" + "=".repeat(46));

  const envOk = checkEnvVars();
  const packagesOk = checkPackages();
  const connectionOk = await checkConnectivity();

  console.log("\n" + "=".repeat(46));
  if (envOk && packagesOk && connectionOk) {
    console.log("✅ All checks passed. You're ready to run `npm run seed`.");
    process.exitCode = 0;
  } else {
    console.log("❌ One or more checks failed — see details above.");
    process.exitCode = 1;
  }
}

main();
