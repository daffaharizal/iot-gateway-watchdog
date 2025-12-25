# IoT Gateway Watchdog Service

Automated monitoring and recovery service for IoT Gateway Platform.

## Features

- Monitor gateway connection status every 30 seconds
- Auto-restart on disconnect detection
- Telegram alerts for disconnect events
- File logging for audit trail
- Runs as Windows Service

## Prerequisites

- Node.js 18 LTS or higher
- Windows OS (for Windows Service)
- Administrator access for service installation

## Quick Start

### 1. Install Dependencies

npm install

### 2. Configure Settings

Edit config/watchdog-config.json:

- Set gateway API URL and auth token
- Set Telegram bot token and chat ID
- Set restart script path

### 3. Test Configuration

npm test

### 4. Install as Windows Service

npm run install-service

### 5. Check Service Status

Open Services.msc and find "IoT Gateway Watchdog"

## Configuration

See config/watchdog-config.json for all settings.

Key settings:

- monitoring.check_interval_seconds: Health check frequency
- recovery.restart_script_path: Path to restart script
- telegram.bot_token: Telegram bot token
- telegram.chat_id: Telegram chat/group ID

## Logs

Logs are stored in ./logs/watchdog.log

## Uninstall

npm run uninstall-service
