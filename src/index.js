const cron = require("node-cron");
const Config = require("./config");
const Logger = require("./logger");
const HealthChecker = require("./healthChecker");
const RecoveryManager = require("./recoveryManager");
const AlertManager = require("./alertManager");

class WatchdogService {
  constructor() {
    this.config = Config;
    this.logger = new Logger(this.config);
    this.healthChecker = new HealthChecker(this.config, this.logger);
    this.recoveryManager = new RecoveryManager(this.config, this.logger);
    this.alertManager = new AlertManager(this.config, this.logger);

    this.previousState = null; // To track state changes
    this.isFirstCheck = true;
  }

  async start() {
    this.logger.info("=== IoT Watchdog Service Started ===");
    this.logger.info("Configuration loaded", {
      plant: this.config.get("gateway").name,
      interval: this.config.get("monitoring").check_interval_seconds,
    });

    // Startup delay
    const startupDelay = this.config.get("monitoring").startup_delay_seconds;
    if (startupDelay > 0) {
      this.logger.info(`Waiting ${startupDelay} seconds before first check...`);
      await this.sleep(startupDelay * 1000);
    }

    // Schedule health checks
    const interval = this.config.get("monitoring").check_interval_seconds;
    const cronExpression = `*/${interval} * * * * *`; // Every X seconds

    this.logger.info(`Starting monitoring with ${interval}s interval`);

    cron.schedule(cronExpression, async () => {
      await this.performHealthCheck();
    });

    // Run first check immediately
    await this.performHealthCheck();
  }

  async performHealthCheck() {
    try {
      const healthData = await this.healthChecker.check();
      const isConnected = healthData.isConnected;

      // State change detection
      if (this.previousState === null) {
        // First check - just record state
        this.previousState = isConnected;
        this.isFirstCheck = false;
        this.logger.info("Initial state recorded", { connected: isConnected });
        return;
      }

      // Check for DISCONNECTION (state change from connected to disconnected)
      if (this.previousState === true && isConnected === false) {
        this.logger.warn("⚠️ STATE CHANGE: Connected → Disconnected");

        // Execute recovery
        const recoveryResult = await this.recoveryManager.executeRestart();

        // Send alert
        await this.alertManager.sendDisconnectAlert(healthData, recoveryResult);

        // Wait after restart
        const waitTime = this.config.get("recovery").wait_after_restart_seconds;
        this.logger.info(
          `Waiting ${waitTime} seconds for gateway to restart...`
        );
        await this.sleep(waitTime * 1000);
      }

      // Update state
      this.previousState = isConnected;
    } catch (error) {
      this.logger.error("Error in health check cycle", {
        error: error.message,
      });
    }
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Start service
const service = new WatchdogService();
service.start().catch((error) => {
  console.error("Failed to start service:", error);
  process.exit(1);
});
