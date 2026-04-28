"use client";
"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Users, Clock, Shield, Zap, BarChart3, FileText } from "lucide-react";

export default function MitraITSupport() {
  return (
    <ProductDetailTemplate
      productName="Mitra – Your Technical Assistant (Virtual IT Support)"
      productSubtitle="On-Demand IT Support"
      description="Virtual IT support service providing on-demand technical assistance for all your IT infrastructure and application needs."
      icon={Users}
      overviewTitle="Your Personal IT Assistant"
      overviewText="Get on-demand technical support with our virtual IT assistant service providing quick troubleshooting and guidance."
      highlights={["24/7 support", "Remote assistance", "Fast response", "Cost-effective"]}
      features={[
        { icon: Clock, title: "24/7 Availability", description: "Round-the-clock support" },
        { icon: Zap, title: "Quick Resolution", description: "Fast problem resolution" },
        { icon: Shield, title: "Security", description: "Secure remote access" },
        { icon: Users, title: "Expert Team", description: "Team of experts" },
        { icon: BarChart3, title: "Reporting", description: "Support tickets and reports" },
        { icon: FileText, title: "Documentation", description: "Detailed resolution documentation" }
      ]}
      useCases={[
        { title: "Software Issues", description: "Resolve software and application issues" },
        { title: "Network Problems", description: "Fix network connectivity issues" },
        { title: "System Issues", description: "Troubleshoot system problems" },
        { title: "User Support", description: "Support for end users" }
      ]}
      pricingPlans={[
        { name: "Pay-As-You-Go", price: "₹500/ticket", features: ["Pay per issue", "Email support", "4-hour response"] },
        { name: "Monthly Support", price: "₹5000/month", features: ["Unlimited issues", "24/7 support", "2-hour response"], highlight: true },
        { name: "Managed Support", price: "₹10000/month", features: ["Proactive monitoring", "Preventive support", "1-hour response", "Dedicated team"] }
      ]}
      ctaHeading="Get IT Support?"
      ctaText="Get expert technical support when you need it with Mitra"
      technicalSpecs={[
        { label: "Response Time", value: "1-4 hours depending on plan" },
        { label: "Availability", value: "24/7/365 coverage" },
        { label: "Support Channels", value: "Phone, Email, Chat, Remote" },
        { label: "Average Resolution", value: "95% same day" },
        { label: "SLA", value: "99.5% availability" },
        { label: "Ticket Management", value: "Full ITSM system" }
      ]}
      integrations={[
        { name: "Remote Support Tools", description: "TeamViewer, AnyDesk, Chrome Remote" },
        { name: "Ticketing Systems", description: "JIRA, ServiceNow integration" },
        { name: "Monitoring Tools", description: "Nagios, Zabbix integration" },
        { name: "Chat Platforms", description: "Slack, Microsoft Teams" },
        { name: "VPN Systems", description: "Secure remote access" },
        { name: "Knowledge Base", description: "Self-service documentation" }
      ]}
      roiBenefits={[
        {
          metric: "Downtime Reduction",
          improvement: "80% reduction",
          description: "Fast support response minimizes productivity loss"
        },
        {
          metric: "IT Staff Cost",
          improvement: "40% savings",
          description: "Outsourced support reduces internal staffing"
        },
        {
          metric: "Issue Resolution",
          improvement: "90% first contact",
          description: "Expert team resolves most issues instantly"
        },
        {
          metric: "User Satisfaction",
          improvement: "4.7/5 rating",
          description: "Responsive support improves satisfaction"
        }
      ]}
      comparisonData={[
        { feature: "Monthly Issues", basic: "Pay per ticket", standard: "Unlimited", premium: "Unlimited" },
        { feature: "Response Time", basic: "4 hours", standard: "2 hours", premium: "1 hour" },
        { feature: "Availability", basic: "9-5 Business", standard: "24/7", premium: "24/7" },
        { feature: "Proactive Monitoring", basic: "✗", standard: "✗", premium: "✓" },
        { feature: "Preventive Support", basic: "✗", standard: "✗", premium: "✓" },
        { feature: "Dedicated Team", basic: "✗", standard: "✗", premium: "✓" },
        { feature: "Monthly Reports", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "SLA Guarantee", basic: "No", standard: "99.5%", premium: "99.9%" }
      ]}
      securityCompliance={[
        "ISO 27001 Certification",
        "SOC 2 Type II",
        "Secure Remote Access",
        "Data Encryption",
        "NDA & Confidentiality",
        "Regular Audits",
        "Background Verification",
        "Incident Reporting",
        "Disaster Recovery",
        "Business Continuity"
      ]}
    />
  );
}
