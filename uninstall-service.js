const Service = require("node-windows").Service;
const path = require("path");

// Create a new service object
const svc = new Service({
  name: "IoT Gateway Watchdog",
  script: path.join(__dirname, "src", "index.js"),
});

// Listen for the "uninstall" event
svc.on("uninstall", () => {
  console.log("✅ Service uninstalled successfully!");
  console.log("Service has been removed from Windows Services.");
});

svc.on("alreadyuninstalled", () => {
  console.log("⚠️ Service is not installed.");
});

// Uninstall the service
console.log("Uninstalling IoT Gateway Watchdog Service...");
svc.uninstall();
