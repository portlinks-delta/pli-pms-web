// lib/triggerNotification.ts
// Use this in any server action or API route to fire a notification trigger.
//
// Usage examples:
//   await triggerNotification("project_billing", { projectName: "ACME Portal", budget: 500000, spent: 480000 });
//   await triggerNotification("lead_followup", { leadName: "Ramesh Shah", assignedTo: "Priya", daysSinceContact: 5 });
//   await triggerNotification("deadline_reminder", { entityType: "Project", entityName: "CRM Build", dueDate: "2025-06-30", daysLeft: 3 });
//   await triggerNotification("external_service", { serviceName: "AWS EC2", renewalDate: "2025-05-01", daysLeft: 7 });
//   await triggerNotification("quotation_followup", { quotationId: "Q-042", clientName: "Infosys Ltd", amount: 150000, sentDate: "2025-04-10" });

export async function triggerNotification(
  triggerKey: string,
  data: Record<string, unknown> = {}
): Promise<void> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

    const res = await fetch(`${baseUrl}/api/notifications/trigger`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ triggerKey, data }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.error(`[triggerNotification] Failed for ${triggerKey}:`, err);
    }
  } catch (error) {
    // Non-blocking — notification failures shouldn't crash business logic
    console.error(`[triggerNotification] Error for ${triggerKey}:`, error);
  }
}