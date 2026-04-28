import { startEmailWorker } from "./lib/emailWorker.ts";

process.on("uncaughtException", (err) => {
  console.error("Worker crashed:", err);
  process.exit(1);
});

startEmailWorker();
console.log("Worker running...");
