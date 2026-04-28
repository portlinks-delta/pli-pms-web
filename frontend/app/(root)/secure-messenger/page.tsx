"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Shield, Lock, Users, Zap, FileText, Clock } from "lucide-react";

export default function SecureMessenger() {
  return (
    <ProductDetailTemplate
      productName="Secure Messenger Platform"
      productSubtitle="Encrypted Communication Solution"
      description="Enterprise-grade secure messaging platform with end-to-end encryption for internal and external communications."
      icon={Lock}
      overviewTitle="Secure Enterprise Communication"
      overviewText="Enable secure team communication with end-to-end encryption, no data retention on servers, and complete privacy compliance."
      highlights={[
        "End-to-end encryption",
        "Group messaging",
        "File sharing",
        "HIPAA compliant",
      ]}
      features={[
        {
          icon: Shield,
          title: "End-to-End Encryption",
          description: "Military-grade message encryption",
        },
        {
          icon: Lock,
          title: "Data Privacy",
          description: "No message retention on servers",
        },
        {
          icon: Users,
          title: "Team Collaboration",
          description: "Group messaging and channels",
        },
        {
          icon: FileText,
          title: "File Sharing",
          description: "Secure file and document sharing",
        },
        {
          icon: Zap,
          title: "Real-time Delivery",
          description: "Instant message delivery",
        },
        {
          icon: Clock,
          title: "Message Search",
          description: "Search and retrieve message history",
        },
      ]}
      useCases={[
        {
          title: "Healthcare Communication",
          description: "HIPAA-compliant medical communications",
        },
        {
          title: "Legal Communications",
          description: "Secure attorney-client communications",
        },
        {
          title: "Business Operations",
          description: "Internal business team communications",
        },
        {
          title: "Remote Teams",
          description: "Secure remote team collaboration",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹40,000",
          features: ["Up to 50 users", "Basic encryption", "Email support"],
        },
        {
          name: "Professional",
          price: "₹80,000",
          features: [
            "Up to 500 users",
            "Advanced features",
            "24/7 support",
            "Admin controls",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: ["Unlimited users", "Custom security", "Dedicated support"],
        },
      ]}
      ctaHeading="Secure Your Communications?"
      ctaText="Schedule a demo and see how encryption protects your sensitive data"
      technicalSpecs={[
        { label: "Encryption", value: "Military-grade AES-256" },
        { label: "Message Delivery", value: "Real-time <100ms" },
        { label: "Max Users", value: "Unlimited capacity" },
        { label: "Group Size", value: "Up to 10,000 members" },
        { label: "File Sharing", value: "Up to 2GB per file" },
        { label: "System Uptime", value: "99.99% SLA" },
      ]}
      integrations={[
        { name: "Enterprise SSO", description: "OAuth2 and SAML integration" },
        { name: "Active Directory", description: "LDAP/AD user sync" },
        {
          name: "Video Conferencing",
          description: "Embedded video call support",
        },
        { name: "Cloud Storage", description: "Cloud storage integration" },
        {
          name: "Backup Systems",
          description: "Automated backup capabilities",
        },
        {
          name: "Compliance Tools",
          description: "Audit and compliance reporting",
        },
      ]}
      roiBenefits={[
        {
          metric: "Security Incidents",
          improvement: "99.9% prevention",
          description: "End-to-end encryption prevents unauthorized access",
        },
        {
          metric: "Compliance Cost",
          improvement: "50% reduction",
          description: "Built-in compliance features reduce audit costs",
        },
        {
          metric: "Communication Speed",
          improvement: "2x faster",
          description: "No message filtering delays communication",
        },
        {
          metric: "User Satisfaction",
          improvement: "4.7/5 rating",
          description: "Private, encrypted communication increases trust",
        },
      ]}
      comparisonData={[
        {
          feature: "User Capacity",
          basic: "50",
          standard: "500",
          premium: "Unlimited",
        },
        {
          feature: "End-to-End Encryption",
          basic: "✓",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Group Messaging",
          basic: "Up to 10",
          standard: "Up to 1000",
          premium: "Up to 10K",
        },
        {
          feature: "File Sharing",
          basic: "100MB",
          standard: "1GB",
          premium: "Unlimited",
        },
        {
          feature: "Message Archive",
          basic: "30 days",
          standard: "1 year",
          premium: "Unlimited",
        },
        {
          feature: "Mobile Apps",
          basic: "✗",
          standard: "Basic",
          premium: "Full",
        },
        {
          feature: "Admin Controls",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Dedicated",
        },
      ]}
      securityCompliance={[
        "End-to-End Encryption Standard",
        "HIPAA Compliance for Healthcare",
        "ISO 27001 Information Security",
        "GDPR Data Protection",
        "SOC 2 Type II Certification",
        "Zero-Knowledge Architecture",
        "Regular Security Audits",
        "Penetration Testing",
        "Automated Backup Systems",
        "Incident Response Plan",
      ]}
    />
  );
}
