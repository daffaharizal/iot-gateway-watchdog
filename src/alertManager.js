const TelegramBot = require("node-telegram-bot-api");

class AlertManager {
  constructor(config, logger) {
    this.config = config;
    this.logger = logger;
    this.telegramConfig = config.get("telegram");
    this.gatewayName = config.get("gateway").name;

    if (this.telegramConfig.enabled) {
      this.bot = new TelegramBot(this.telegramConfig.bot_token, {
        polling: false,
      });
    }
  }

  async sendDisconnectAlert(healthData, recoveryResult) {
    if (!this.telegramConfig.enabled) {
      this.logger.warn("Telegram alerts are disabled");
      return;
    }

    const timestamp = new Date().toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      hour12: false,
    });

    const message = `
🚨 *GATEWAY DISCONNECT DETECTED*

🏭 *Plant:* ${this.gatewayName}
⏰ *Time:* ${timestamp}
📍 *Last Active:* ${healthData.lastAlive || "Unknown"}
⚠️ *Status:* DISCONNECTED

🔄 *Action Taken:*
${
  recoveryResult.success
    ? "✅ Restart command executed successfully"
    : "❌ Restart command failed"
}

${recoveryResult.message ? `📝 Details: ${recoveryResult.message}` : ""}

_Monitoring continues every 30 seconds..._
    `.trim();

    try {
      await this.bot.sendMessage(this.telegramConfig.chat_id, message, {
        parse_mode: "Markdown",
      });
      this.logger.info("Disconnect alert sent to Telegram");
    } catch (error) {
      this.logger.error("Failed to send Telegram alert", {
        error: error.message,
      });
    }
  }

  async sendTestMessage() {
    if (!this.telegramConfig.enabled) {
      console.log("Telegram is disabled in configuration");
      return false;
    }

    const message = `
🤖 *WATCHDOG SERVICE TEST*

🏭 *Plant:* ${this.gatewayName}
⏰ *Time:* ${new Date().toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      hour12: false,
    })}

✅ Telegram integration is working correctly!

This is a test message from IoT Watchdog Service.
    `.trim();

    try {
      await this.bot.sendMessage(this.telegramConfig.chat_id, message, {
        parse_mode: "Markdown",
      });
      console.log("✅ Test message sent successfully to Telegram");
      return true;
    } catch (error) {
      console.error("❌ Failed to send test message:", error.message);
      return false;
    }
  }
}

module.exports = AlertManager;
