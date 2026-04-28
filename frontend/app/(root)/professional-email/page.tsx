"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Mail, Shield, Users, BarChart3, Clock, Zap } from "lucide-react";

export default function ProfessionalEmail() {
  return (
    <ProductDetailTemplate
      productName="Professional Email Solutions"
      productSubtitle="Business Email Hosting"
      description="Professional email hosting with unlimited storage, security, and mobile access for your organization."
      icon={Mail}
      overviewTitle="Professional Email for Business"
      overviewText="Host your business emails with professional domain addresses, unlimited storage, and enterprise-grade security."
      highlights={["Custom domain", "Unlimited storage", "Mobile access", "Spam filtering"]}
      features={[
        { icon: Mail, title: "Email Hosting", description: "Unlimited email accounts and storage" },
        { icon: Shield, title: "Security", description: "Spam and virus protection" },
        { icon: Users, title: "Collaboration", description: "Calendar and contact sharing" },
        { icon: BarChart3, title: "Analytics", description: "Email usage reports" },
        { icon: Clock, title: "Mobile Access", description: "Access from any device" },
        { icon: Zap, title: "Support", description: "24/7 technical support" }
      ]}
      useCases={[
        { title: "Business Email", description: "Company-wide professional email" },
        { title: "Team Collaboration", description: "Email with calendar sharing" },
        { title: "Department Email", description: "Departmental email accounts" },
        { title: "Executive Email", description: "Executive email with assistant access" }
      ]}
      pricingPlans={[
        { name: "Basic", price: "₹200/user/month", features: ["50GB storage", "Desktop & mobile", "Support"] },
        { name: "Professional", price: "₹400/user/month", features: ["Unlimited storage", "Advanced security", "24/7 support"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Custom features", "Dedicated support", "Advanced compliance"] }
      ]}
      ctaHeading="Setup Professional Email?"
      ctaText="Get your business email with a professional domain today"
      technicalSpecs={[
        { label: "Storage", value: "50GB to unlimited options" },
        { label: "Email Accounts", value: "Unlimited per plan" },
        { label: "Uptime SLA", value: "99.9% guaranteed" },
        { label: "API Support", value: "IMAP, POP3, SMTP" },
        { label: "Device Sync", value: "Automatic sync across devices" },
        { label: "Backup Frequency", value: "Hourly backups" }
      ]}
      integrations={[
        { name: "Calendar Services", description: "Calendar sharing and scheduling" },
        { name: "Contact Management", description: "Shared contacts and distribution lists" },
        { name: "Mobile Apps", description: "iOS and Android native apps" },
        { name: "Desktop Clients", description: "Outlook and Thunderbird support" },
        { name: "Video Conferencing", description: "Integration with Teams/Meet" },
        { name: "Document Collaboration", description: "OneDrive, Google Drive sync" }
      ]}
      roiBenefits={[
        {
          metric: "Professionalism",
          improvement: "100%",
          description: "Custom domain email improves brand credibility"
        },
        {
          metric: "Security",
          improvement: "99.95% protection",
          description: "Enterprise-grade encryption and spam filtering"
        },
        {
          metric: "Reliability",
          improvement: "99.9% uptime",
          description: "Guaranteed availability ensures business continuity"
        },
        {
          metric: "Collaboration",
          improvement: "40% efficiency gain",
          description: "Calendar and contact sharing improves teamwork"
        }
      ]}
      comparisonData={[
        { feature: "Storage", basic: "50GB", standard: "Unlimited", premium: "Unlimited" },
        { feature: "Accounts", basic: "10", standard: "Unlimited", premium: "Unlimited" },
        { feature: "Security", basic: "Basic SSL", standard: "Advanced", premium: "Enterprise" },
        { feature: "Spam Filtering", basic: "Basic", standard: "Advanced", premium: "AI-powered" },
        { feature: "Mobile Access", basic: "Limited", standard: "Full", premium: "Full" },
        { feature: "Support", basic: "Email", standard: "24/7 Chat", premium: "24/7 Phone" },
        { feature: "Compliance", basic: "Basic", standard: "GDPR", premium: "HIPAA + GDPR" },
        { feature: "Uptime Guarantee", basic: "99%", standard: "99.9%", premium: "99.99%" }
      ]}
      securityCompliance={[
        "AES-256 Encryption",
        "GDPR Compliance",
        "HIPAA Compliance",
        "Two-Factor Authentication",
        "Advanced Spam Filter",
        "Virus Protection",
        "Regular Backups",
        "DLP Capabilities",
        "Audit Logging",
        "Incident Response"
      ]}
    />
  );
}
 