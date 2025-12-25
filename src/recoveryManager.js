const { exec } = require("child_process");
const fs = require("fs");

class RecoveryManager {
  constructor(config, logger) {
    this.config = config;
    this.logger = logger;
    this.recoveryConfig = config.get("recovery");
  }

  async executeRestart() {
    if (!this.recoveryConfig.enabled) {
      this.logger.warn("Recovery is disabled in configuration");
      return { success: false, message: "Recovery disabled" };
    }

    const scriptPath = this.recoveryConfig.restart_script_path;

    // Check if script exists
    if (!fs.existsSync(scriptPath)) {
      this.logger.error("Restart script not found", { path: scriptPath });
      return {
        success: false,
        message: `Script not found: ${scriptPath}`,
      };
    }

    this.logger.info("Executing restart script...", { script: scriptPath });

    return new Promise((resolve) => {
      exec(`"${scriptPath}"`, (error, stdout, stderr) => {
        if (error) {
          this.logger.error("Restart script execution failed", {
            error: error.message,
            stderr: stderr,
          });
          resolve({
            success: false,
            message: error.message,
            stderr: stderr,
          });
          return;
        }

        this.logger.success("Restart script executed successfully", {
          stdout: stdout.trim(),
        });

        resolve({
          success: true,
          message: "Restart command executed",
          stdout: stdout.trim(),
        });
      });
    });
  }
}

module.exports = RecoveryManager;
