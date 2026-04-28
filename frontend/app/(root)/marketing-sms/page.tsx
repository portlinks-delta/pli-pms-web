"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { MessageSquare, Users, BarChart3, Zap, Clock, Shield } from "lucide-react";

export default function MarketingSMS() {
  return (
    <ProductDetailTemplate
      productName="Marketing SMS"
      productSubtitle="SMS Marketing Platform"
      description="Bulk SMS marketing platform for promotional campaigns, offers, and customer engagement with high delivery rates."
      icon={MessageSquare}
      overviewTitle="SMS Marketing Campaigns"
      overviewText="Send targeted SMS campaigns to reach your customers with promotional offers, announcements, and engagement messages."
      highlights={["High delivery", "Bulk SMS", "Scheduling", "Analytics"]}
      features={[
        { icon: MessageSquare, title: "Bulk SMS", description: "Send SMS to thousands instantly" },
        { icon: Users, title: "Contact Management", description: "Manage contact lists and groups" },
        { icon: Clock, title: "Scheduling", description: "Schedule campaigns for optimal time" },
        { icon: Zap, title: "Templates", description: "Pre-built SMS templates" },
        { icon: BarChart3, title: "Analytics", description: "Detailed campaign analytics" },
        { icon: Shield, title: "Compliance", description: "DND and regulatory compliance" }
      ]}
      useCases={[
        { title: "Promotional Campaigns", description: "Promote offers and discounts" },
        { title: "Customer Engagement", description: "Engage customers with updates" },
        { title: "Flash Sales", description: "Announce flash sales and deals" },
        { title: "Transactional SMS", description: "Send transaction updates" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹1000/month", features: ["1000 SMS", "Basic templates", "Email support"] },
        { name: "Growth", price: "₹3000/month", features: ["10000 SMS", "Advanced features", "24/7 support"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Unlimited SMS", "Custom features", "Dedicated support"] }
      ]}
      ctaHeading="Start Your SMS Campaign?"
      ctaText="Reach your customers with effective SMS marketing"
      technicalSpecs={[
        { label: "Delivery Rate", value: "99.5%+ guaranteed" },
        { label: "Message Type", value: "Unicode and ASCII SMS" },
        { label: "Max Message Length", value: "160-1600 characters" },
        { label: "Delivery Speed", value: "< 5 seconds average" },
        { label: "API Rate Limit", value: "10,000 SMS/minute" },
        { label: "Message Storage", value: "5 years retention" }
      ]}
      integrations={[
        { name: "CRM Systems", description: "Salesforce and HubSpot integration" },
        { name: "Email Platforms", description: "Combined email and SMS campaigns" },
        { name: "Analytics Tools", description: "Google Analytics and BI platforms" },
        { name: "Payment Gateways", description: "Stripe and PayPal integration" },
        { name: "Webhook Support", description: "Real-time delivery reports" },
        { name: "API Access", description: "REST API for custom integration" }
      ]}
      roiBenefits={[
        {
          metric: "Engagement Rate",
          improvement: "98% delivery",
          description: "SMS has highest open rate of any channel"
        },
        {
          metric: "Campaign Cost",
          improvement: "70% savings",
          description: "SMS is cheaper than other marketing channels"
        },
        {
          metric: "Conversion Rate",
          improvement: "25% higher",
          description: "SMS drives more conversions than email"
        },
        {
          metric: "Response Time",
          improvement: "Average 90 minutes",
          description: "SMS gets faster responses than other channels"
        }
      ]}
      comparisonData={[
        { feature: "Monthly SMS", basic: "1,000", standard: "10,000", premium: "100,000+" },
        { feature: "Delivery Rate", basic: "99%", standard: "99.5%", premium: "99.9%" },
        { feature: "Personalization", basic: "Basic", standard: "Advanced", premium: "AI-powered" },
        { feature: "Scheduling", basic: "Pre-set times", standard: "Flexible", premium: "Optimal time" },
        { feature: "Analytics", basic: "Basic", standard: "Advanced", premium: "Real-time" },
        { feature: "Contact Lists", basic: "Single", standard: "Multiple", premium: "Unlimited" },
        { feature: "API Access", basic: "✗", standard: "Limited", premium: "Unlimited" },
        { feature: "Support", basic: "Email", standard: "24/7", premium: "24/7 + Dedicated" }
      ]}
      securityCompliance={[
        "TCPA Compliance",
        "DND List Management",
        "GDPR Data Protection",
        "Data Encryption (AES-256)",
        "Secure API with OAuth",
        "No Spam Policy",
        "Opt-in Verification",
        "Regular Security Audits",
        "Backup Systems",
        "Incident Response Plan"
      ]}
    />
  );
}
