import { Queue, Worker } from "bullmq";
import nodemailer from "nodemailer";

// redis connection
const connection = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: parseInt(process.env.REDIS_PORT || "6379"),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
};

// email transporter
export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "hello.ak1521@gmail.com",
    pass: "mypa zufb zkjf eyue",
  },
});

// email queue (bullmq) - lazy initialized
let _emailQueue: Queue | null = null;
export const getEmailQueue = () => {
  if (!_emailQueue) {
    _emailQueue = new Queue("newsletter-queue", {
      connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "fixed", delay: 5000 },
        removeOnComplete: 100,
        removeOnFail: 200,
      },
    });
  }
  return _emailQueue;
};

// Legacy export for compatibility (deprecated)
// Using a Proxy to ensure the Queue is only instantiated when a method is actually called
export const emailQueue = new Proxy({} as Queue, {
  get: (target, prop) => {
    const queue = getEmailQueue();
    const value = (queue as any)[prop];
    return typeof value === 'function' ? value.bind(queue) : value;
  }
});

// start the worker function
export function startEmailWorker() {
  const worker = new Worker(
    "newsletter-queue",
    async (job) => {
      const { subject, content, subscribers } = job.data;
      let sentCount = 0,
        failedCount = 0;

      for (const subscriber of subscribers) {
        try {
          await transporter.sendMail({
            from: "<hello.ak1521@gmail.com>",
            to: subscriber.email,
            subject,
            html: content,
          });
          sentCount++;
          console.log(`✅ [Job ${job.id}] Sent → ${subscriber.email}`);
        } catch (err: any) {
          failedCount++;
          console.error(
            `❌ [Job ${job.id}] Failed → ${subscriber.email}:`,
            err.message,
          );
        }
      }

      console.log(
        `[Job ${job.id}] done — sent: ${sentCount}, failed: ${failedCount}`,
      );
      return { sentCount, failedCount };
    },
    { connection, concurrency: 10 },
  );

  worker.on("failed", (job, err) =>
    console.error(`❌ Job ${job?.id} failed after all retries:`, err.message),
  );

  console.log("🚀 Email worker started");
  return worker;
}
