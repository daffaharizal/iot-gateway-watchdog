const Service = require("node-windows").Service;
const path = require("path");

// Create a new service object
const svc = new Service({
  name: "IoT Gateway Watchdog",
  description: "Monitors IoT Gateway and performs auto-restart on disconnect",
  script: path.join(__dirname, "src", "index.js"),
  nodeOptions: ["--harmony", "--max_old_space_size=4096"],
});

// Listen for the "install" event
svc.on("install", () => {
  console.log("✅ Service installed successfully!");
  console.log("Starting service...");
  svc.start();
});

svc.on("start", () => {
  console.log("✅ Service started successfully!");
  console.log("\nService Details:");
  console.log(`  Name: ${svc.name}`);
  console.log(`  Description: ${svc.description}`);
  console.log("\nYou can manage this service via:");
  console.log("  - Services.msc (Windows Services Manager)");
  console.log('  - net start "IoT Gateway Watchdog"');
  console.log('  - net stop "IoT Gateway Watchdog"');
});

svc.on("alreadyinstalled", () => {
  console.log("⚠️ Service is already installed.");
  console.log("Run uninstall-service.js first if you want to reinstall.");
});

// Install the service
console.log("Installing IoT Gateway Watchdog Service...");
svc.install();
