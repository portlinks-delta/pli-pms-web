"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Phone, Users, BarChart3, Zap, Clock, Shield } from "lucide-react";

export default function AutomaticInvitationCalls() {
  return (
    <ProductDetailTemplate
      productName="Automatic Invitation Calls"
      productSubtitle="Event & Notification Calling"
      description="Automated voice call system for event invitations, notifications, and announcements with voice personalization."
      icon={Phone}
      overviewTitle="Automated Voice Communications"
      overviewText="Send automated voice calls for invitations, reminders, and important announcements with personalization and tracking."
      highlights={["Voice calls", "Personalization", "Scheduling", "Analytics"]}
      features={[
        {
          icon: Phone,
          title: "Voice Calls",
          description: "Send automated voice messages",
        },
        {
          icon: Users,
          title: "Recipient Management",
          description: "Manage contact lists",
        },
        {
          icon: Clock,
          title: "Scheduling",
          description: "Schedule calls at optimal times",
        },
        {
          icon: Zap,
          title: "Personalization",
          description: "Personalized messages",
        },
        {
          icon: BarChart3,
          title: "Reports",
          description: "Call delivery reports",
        },
        {
          icon: Shield,
          title: "Compliance",
          description: "Regulatory compliance",
        },
      ]}
      useCases={[
        {
          title: "Event Invitations",
          description: "Send event invitations automatically",
        },
        {
          title: "Appointment Reminders",
          description: "Appointment reminder calls",
        },
        { title: "Announcements", description: "Important announcements" },
        { title: "Surveys", description: "Automated survey calls" },
      ]}
      pricingPlans={[
        {
          name: "Startup",
          price: "₹2000/month",
          features: ["1000 calls/month", "Basic features", "Email support"],
        },
        {
          name: "Growth",
          price: "₹5000/month",
          features: ["5000 calls/month", "Personalization", "24/7 support"],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: ["Unlimited calls", "Custom features", "Dedicated support"],
        },
      ]}
      ctaHeading="Automate Your Communications?"
      ctaText="Start sending automated voice calls for your events and notifications"
      technicalSpecs={[
        { label: "Call Volume Capacity", value: "1,000 to 100,000+ calls/day" },
        { label: "Voice Quality", value: "Crystal clear HD voice" },
        { label: "Connection Speed", value: "< 5 second connection" },
        { label: "Uptime SLA", value: "99.9% guaranteed" },
        { label: "API Rate Limit", value: "10,000 requests/hour" },
        { label: "Data Retention", value: "2 years with analytics" },
      ]}
      integrations={[
        {
          name: "CRM Systems",
          description: "Salesforce and HubSpot integration",
        },
        {
          name: "Calendar Systems",
          description: "Google Calendar and Outlook sync",
        },
        { name: "Email Services", description: "Follow-up email integration" },
        {
          name: "SMS Gateway",
          description: "Combined SMS and voice campaigns",
        },
        {
          name: "Analytics Platform",
          description: "Business intelligence tools",
        },
        { name: "Webhook Support", description: "Real-time callback events" },
      ]}
      roiBenefits={[
        {
          metric: "Call Completion Rate",
          improvement: "94% average",
          description:
            "Optimized timing and scheduling improves connection rates",
        },
        {
          metric: "Administrative Time",
          improvement: "95% reduction",
          description: "Automated system eliminates manual calling",
        },
        {
          metric: "Response Rate",
          improvement: "60% higher",
          description: "Personalized messages improve recipient engagement",
        },
        {
          metric: "Cost Per Call",
          improvement: "70% savings",
          description:
            "Bulk calling rates significantly reduce communication costs",
        },
      ]}
      comparisonData={[
        {
          feature: "Monthly Calls",
          basic: "1,000",
          standard: "5,000",
          premium: "100,000+",
        },
        {
          feature: "Personalization",
          basic: "Basic",
          standard: "Advanced",
          premium: "AI-powered",
        },
        {
          feature: "Scheduling",
          basic: "Pre-set times",
          standard: "Flexible timing",
          premium: "Optimal time",
        },
        {
          feature: "Call Reports",
          basic: "Daily",
          standard: "Real-time",
          premium: "Real-time",
        },
        {
          feature: "Language Support",
          basic: "English",
          standard: "10 languages",
          premium: "50+ languages",
        },
        {
          feature: "API Access",
          basic: "✗",
          standard: "Limited",
          premium: "Unlimited",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Dedicated",
        },
        {
          feature: "Compliance",
          basic: "Basic",
          standard: "Full TCPA",
          premium: "Full + Custom",
        },
      ]}
      securityCompliance={[
        "TCPA Compliance (Telemarketing)",
        "GDPR Data Protection",
        "DNC List Compliance",
        "Call Recording Consent",
        "AES-256 Encryption",
        "Secure API with OAuth",
        "Regular Security Audits",
        "Incident Response Plan",
        "Backup Systems",
        "Data Privacy Standards",
      ]}
    />
  );
}
