// lib/notificationSeeder.ts
// Call this once on app init or from an API route to ensure defaults exist.

import Notification from "@/models/notification";

const DEFAULT_CONFIGS = [
  {
    triggerKey: "project_cost",
    triggerName: "Project Cost Notification",
    enableWhatsapp: false,
    enableEmail: false,
    contacts: [],
    isActive: true,
  },
  {
    triggerKey: "lead_followup",
    triggerName: "Lead Follow-up Reminder",
    enableWhatsapp: false,
    enableEmail: false,
    contacts: [],
    isActive: true,
  },
  {
    triggerKey: "deadline_reminder",
    triggerName: "Deadline Reminder",
    enableWhatsapp: false,
    enableEmail: false,
    contacts: [],
    isActive: true,
  },
  {
    triggerKey: "external_service",
    triggerName: "External Service Reminder",
    enableWhatsapp: false,
    enableEmail: false,
    contacts: [],
    isActive: true,
  },
  {
    triggerKey: "quotation_followup",
    triggerName: "Quotation Follow-up Reminder",
    enableWhatsapp: false,
    enableEmail: false,
    contacts: [],
    isActive: true,
  },
];

export async function seedNotificationConfigs() {
  for (const config of DEFAULT_CONFIGS) {
    await Notification.findOneAndUpdate(
      { triggerKey: config.triggerKey },
      { $setOnInsert: config },
      { upsert: true, new: true }
    );
  }
}


// export async function AddNotification(notification: INotification){
//     const notification = await Notification.create(notification);
//     return notification;
// }   