const axios = require("axios");

class HealthChecker {
  constructor(config, logger) {
    this.config = config;
    this.logger = logger;
    this.gatewayConfig = config.get("gateway");
  }

  async check() {
    try {
      const headers = {};

      // Add authentication if enabled
      if (this.gatewayConfig.auth.enabled) {
        if (this.gatewayConfig.auth.type === "bearer") {
          headers["Authorization"] = `Bearer ${this.gatewayConfig.auth.token}`;
        }
      }

      this.logger.info("Checking gateway health...", {
        url: this.gatewayConfig.api_url,
      });

      const response = await axios.get(this.gatewayConfig.api_url, {
        timeout: this.gatewayConfig.timeout_ms,
        headers: headers,
      });

      // Parse response
      const statusRuntime = response.data?.data?.statusRuntime;
      const lastAlive = response.data?.data?.lastAliveAtFormatted;

      if (typeof statusRuntime !== "boolean") {
        throw new Error(
          "Invalid response format: statusRuntime is not boolean"
        );
      }

      const result = {
        isConnected: statusRuntime,
        lastAlive: lastAlive,
        timestamp: new Date().toISOString(),
        responseTime: response.headers["x-response-time"] || "N/A",
      };

      if (result.isConnected) {
        this.logger.info("Gateway is CONNECTED", result);
      } else {
        this.logger.warn("Gateway is DISCONNECTED", result);
      }

      return result;
    } catch (error) {
      this.logger.error("Health check failed", {
        error: error.message,
        code: error.code,
      });

      return {
        isConnected: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }
}

module.exports = HealthChecker;
