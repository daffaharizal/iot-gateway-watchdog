const fs = require("fs");
const path = require("path");

class Logger {
  constructor(config) {
    this.enabled = config.get("logging").enabled;
    this.logPath = config.get("logging").file_path;
    this.consoleOutput = config.get("logging").console_output;

    // Create logs directory if not exists
    const logDir = path.dirname(this.logPath);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  log(level, message, data = null) {
    if (!this.enabled) return;

    const timestamp = new Date()
      .toISOString()
      .replace("T", " ")
      .substring(0, 19);
    let logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

    if (data) {
      logMessage += ` | ${JSON.stringify(data)}`;
    }

    // Write to file
    try {
      fs.appendFileSync(this.logPath, logMessage + "\n");
    } catch (error) {
      console.error("Failed to write log:", error.message);
    }

    // Console output
    if (this.consoleOutput) {
      console.log(logMessage);
    }
  }

  info(message, data) {
    this.log("info", message, data);
  }

  warn(message, data) {
    this.log("warn", message, data);
  }

  error(message, data) {
    this.log("error", message, data);
  }

  success(message, data) {
    this.log("success", message, data);
  }
}

module.exports = Logger;
