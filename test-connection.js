const Config = require("./src/config");
const Logger = require("./src/logger");
const HealthChecker = require("./src/healthChecker");
const AlertManager = require("./src/alertManager");

async function test() {
  console.log("=== IoT Watchdog - Connection Test ===\n");

  const config = Config;
  const logger = new Logger(config);
  const healthChecker = new HealthChecker(config, logger);
  const alertManager = new AlertManager(config, logger);

  // Test 1: Gateway Connection
  console.log("Test 1: Checking gateway connection...");
  const result = await healthChecker.check();

  console.log("\nResult:");
  console.log(`  Connected: ${result.isConnected}`);
  console.log(`  Last Alive: ${result.lastAlive || "N/A"}`);
  console.log(`  Timestamp: ${result.timestamp}`);

  if (result.error) {
    console.log(`  Error: ${result.error}`);
  }

  // Test 2: Telegram
  console.log("\n\nTest 2: Sending test message to Telegram...");
  await alertManager.sendTestMessage();

  console.log("\n=== Test Complete ===");
}

test().catch((error) => {
  console.error("Test failed:", error);
});
