const fs = require("fs");
const path = require("path");

class Config {
  constructor() {
    this.configPath = path.join(__dirname, "../config/watchdog-config.json");
    this.config = null;
    this.load();
  }

  load() {
    try {
      const data = fs.readFileSync(this.configPath, "utf8");
      this.config = JSON.parse(data);
      return true;
    } catch (error) {
      console.error("Failed to load configuration:", error.message);
      process.exit(1);
    }
  }

  get(key) {
    return this.config[key];
  }

  getAll() {
    return this.config;
  }
}

module.exports = new Config();
