const { exec, spawn } = require("child_process");
const fs = require("fs");

const LOG_FILE = "server.log";

// Kill all node processes safely
function killNode() {
  return new Promise((resolve) => {
    console.log("🔪 Killing existing Node processes...");
    exec("taskkill /F /IM node.exe", () => {
      setTimeout(resolve, 2000);
    });
  });
}

// Start dev server
function startServer() {
  console.log("🚀 Starting dev server...\n");

  const out = fs.createWriteStream(LOG_FILE, { flags: "a" });

  const child = spawn("npm", ["run", "dev"], {
    shell: true,
  });

  child.stdout.on("data", (data) => {
    const text = data.toString();
    process.stdout.write(text);
    out.write(text);

    if (/ready|error|3000/i.test(text)) {
      console.log(`\n=== SERVER STATUS: ${text.trim()} ===\n`);
    }
  });

  child.stderr.on("data", (data) => {
    const text = data.toString();
    process.stderr.write(text);
    out.write(text);
  });

  child.on("close", (code) => {
    console.log(`❌ Server exited with code ${code}`);
  });
}

// Check port
function checkPort() {
  const net = require("net");
  const client = new net.Socket();

  client.connect(3000, "127.0.0.1", () => {
    console.log("✅ Port 3000 is LIVE");
    client.destroy();
  });

  client.on("error", () => {
    console.log("❌ Port 3000 NOT reachable");
  });
}

// Run sequence
(async () => {
  await killNode();
  startServer();

  setTimeout(checkPort, 12000);
})();
