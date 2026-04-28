// app/api/notifications/trigger/route.ts
// Internal API — call this from your lead/project/quotation APIs when events occur.
// POST { triggerKey, data }

import { NextRequest, NextResponse } from "next/server";

import {
  sendNotifications,
  buildProjectCostMessage,
  buildLeadFollowupMessage,
  buildDeadlineReminderMessage,
  buildExternalServiceMessage,
  buildQuotationFollowupMessage,
} from "@/notifications/notificationSender";
import dbConnect from "@/lib/mongodb";
import NotificationConfig from "@/models/notification";

type TriggerKey =
  | "project_cost"
  | "lead_followup"
  | "deadline_reminder"
  | "external_service"
  | "quotation_followup";

function buildMessage(triggerKey: TriggerKey, data: Record<string, unknown>): string {
  switch (triggerKey) {
    case "project_cost":
      return buildProjectCostMessage(data as Parameters<typeof buildProjectCostMessage>[0]);
    case "lead_followup":
      return buildLeadFollowupMessage(data as Parameters<typeof buildLeadFollowupMessage>[0]);
    case "deadline_reminder":
      return buildDeadlineReminderMessage(data as Parameters<typeof buildDeadlineReminderMessage>[0]);
    case "external_service":
      return buildExternalServiceMessage(data as Parameters<typeof buildExternalServiceMessage>[0]);
    case "quotation_followup":
      return buildQuotationFollowupMessage(data as Parameters<typeof buildQuotationFollowupMessage>[0]);
    default:
      return "CRM notification triggered.";
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { triggerKey, data } = body;

    if (!triggerKey) {
      return NextResponse.json({ success: false, message: "triggerKey is required" }, { status: 400 });
    }

    const config = await NotificationConfig.findOne({ triggerKey, isActive: true });

    if (!config) {
      return NextResponse.json({
        success: false,
        message: `No active config found for trigger: ${triggerKey}`,
      });
    }

    if (!config.enableWhatsapp && !config.enableEmail) {
      return NextResponse.json({
        success: true,
        message: "Trigger matched but no channels enabled — skipped.",
      });
    }

    if (!config.contacts.length) {
      return NextResponse.json({
        success: true,
        message: "Trigger matched but no contacts configured — skipped.",
      });
    }

    const message = buildMessage(triggerKey as TriggerKey, data ?? {});

    await sendNotifications({
      triggerKey,
      triggerName: config.triggerName,
      message,
      contacts: config.contacts,
      enableWhatsapp: config.enableWhatsapp,
      enableEmail: config.enableEmail,
    });

    // Record last triggered time
    await NotificationConfig.findByIdAndUpdate(config._id, {
      $set: { lastTriggeredAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      message: `Notifications sent for: ${config.triggerName}`,
      sentTo: config.contacts.length,
      channels: {
        whatsapp: config.enableWhatsapp,
        email: config.enableEmail,
      },
    });
  } catch (error) {
    console.error("[POST /api/notifications/trigger]", error);
    return NextResponse.json({ success: false, message: "Trigger failed" }, { status: 500 });
  }
}