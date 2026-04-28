// lib/notificationSender.ts
// Mock notification sender — replace with real WhatsApp API / nodemailer later.

import { IContact } from "@/models/notification";

interface NotificationPayload {
  triggerKey: string;
  triggerName: string;
  message: string;
  contacts: IContact[];
  enableWhatsapp: boolean;
  enableEmail: boolean;
}

export async function sendNotifications(payload: NotificationPayload): Promise<void> {
  const { triggerKey, triggerName, message, contacts, enableWhatsapp, enableEmail } = payload;

  if (!contacts.length) {
    console.log(`[Notifications] No contacts configured for trigger: ${triggerKey}`);
    return;
  }

  for (const contact of contacts) {
    if (enableWhatsapp && contact.phoneNumber) {
      // TODO: Replace with real WhatsApp Business API call
      // e.g. Twilio, Meta Cloud API, etc.
      console.log(
        `[MOCK WhatsApp] → ${contact.name} (${contact.phoneNumber})\n` +
        `  Trigger: ${triggerName}\n` +
        `  Message: ${message}\n`
      );

      // Example Twilio WhatsApp call (commented out):
      // await twilioClient.messages.create({
      //   from: 'whatsapp:+14155238886',
      //   to: `whatsapp:${contact.phoneNumber}`,
      //   body: `[${triggerName}] ${message}`,
      // });
    }

    if (enableEmail && contact.email) {
      // TODO: Replace with real email service (nodemailer, SendGrid, etc.)
      console.log(
        `[MOCK Email] → ${contact.name} (${contact.email})\n` +
        `  Subject: [CRM Alert] ${triggerName}\n` +
        `  Body: ${message}\n`
      );

      // Example nodemailer call (commented out):
      // await transporter.sendMail({
      //   to: contact.email,
      //   subject: `[CRM Alert] ${triggerName}`,
      //   text: message,
      // });
    }
  }
}

// ─── Trigger-specific helpers ────────────────────────────────────────────────

export function buildProjectCostMessage(data: {
  projectName: string;
  budget: number;
  spent: number;
  currency?: string;
}): string {
  const cur = data.currency ?? "₹";
  const pct = ((data.spent / data.budget) * 100).toFixed(1);
  return (
    `Project "${data.projectName}" has consumed ${cur}${data.spent.toLocaleString()} ` +
    `of ${cur}${data.budget.toLocaleString()} budget (${pct}%). Please review.`
  );
}

export function buildLeadFollowupMessage(data: {
  leadName: string;
  assignedTo: string;
  daysSinceContact: number;
}): string {
  return (
    `Follow-up required: Lead "${data.leadName}" assigned to ${data.assignedTo} ` +
    `has not been contacted in ${data.daysSinceContact} day(s). Please take action.`
  );
}

export function buildDeadlineReminderMessage(data: {
  entityType: string;
  entityName: string;
  dueDate: string;
  daysLeft: number;
}): string {
  return (
    `Deadline Alert: ${data.entityType} "${data.entityName}" is due on ${data.dueDate} ` +
    `(${data.daysLeft} day(s) remaining). Please ensure timely completion.`
  );
}

export function buildExternalServiceMessage(data: {
  serviceName: string;
  renewalDate: string;
  daysLeft: number;
}): string {
  return (
    `External Service Reminder: "${data.serviceName}" renewal is due on ${data.renewalDate} ` +
    `(${data.daysLeft} day(s) left). Please renew to avoid disruption.`
  );
}

export function buildQuotationFollowupMessage(data: {
  quotationId: string;
  clientName: string;
  amount: number;
  sentDate: string;
  currency?: string;
}): string {
  const cur = data.currency ?? "₹";
  return (
    `Quotation Follow-up: Quote #${data.quotationId} (${cur}${data.amount.toLocaleString()}) ` +
    `sent to "${data.clientName}" on ${data.sentDate} is still pending. Please follow up.`
  );
}