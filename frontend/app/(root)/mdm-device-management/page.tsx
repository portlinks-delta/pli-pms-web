"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Shield, Users, Clock, BarChart3, Zap, FileText } from "lucide-react";

export default function MDMDeviceManagement() {
  return (
    <ProductDetailTemplate
      productName="MDM & Laptop Device Management (Samsung Knox Partner)"
      productSubtitle="Mobile Device Management"
      description="Enterprise mobile device management solution with Samsung Knox integration for secure device management and control."
      icon={Shield}
      overviewTitle="Manage Your Device Fleet"
      overviewText="Control and monitor your organization's mobile devices and laptops with comprehensive MDM solution including Samsung Knox security."
      highlights={[
        "Device control",
        "Security policies",
        "Remote management",
        "Samsung Knox",
      ]}
      features={[
        {
          icon: Shield,
          title: "Device Security",
          description: "Enforce security policies on devices",
        },
        {
          icon: Users,
          title: "User Management",
          description: "Manage device users and access",
        },
        {
          icon: Clock,
          title: "Remote Management",
          description: "Manage devices remotely and securely",
        },
        {
          icon: BarChart3,
          title: "Asset Tracking",
          description: "Track device inventory and usage",
        },
        {
          icon: Zap,
          title: "Application Control",
          description: "Control app installations and updates",
        },
        {
          icon: FileText,
          title: "Compliance",
          description: "Compliance monitoring and reporting",
        },
      ]}
      useCases={[
        {
          title: "Enterprise Mobility",
          description: "Manage enterprise mobile fleet",
        },
        { title: "Remote Work", description: "Secure remote work devices" },
        {
          title: "BYOD Program",
          description: "Bring-your-own-device programs",
        },
        {
          title: "Field Operations",
          description: "Field worker device management",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹50,000",
          features: ["Up to 100 devices", "Basic policies", "Email support"],
        },
        {
          name: "Professional",
          price: "₹1,00,000",
          features: [
            "Up to 1000 devices",
            "Advanced policies",
            "24/7 support",
            "Knox integration",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited devices",
            "Custom policies",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Secure Your Mobile Devices?"
      ctaText="Schedule a consultation to discuss your device management requirements"
      technicalSpecs={[
        { label: "Supported Devices", value: "Android, iOS, Windows, macOS" },
        { label: "Device Capacity", value: "Unlimited scaling" },
        { label: "Update Frequency", value: "Real-time policy push" },
        { label: "Knox Certification", value: "Level 1 & 3 support" },
        { label: "API Rate Limit", value: "10,000 requests/hour" },
        { label: "Data Retention", value: "7 years with audit logs" },
      ]}
      integrations={[
        { name: "Active Directory", description: "Enterprise AD integration" },
        { name: "Samsung Knox", description: "Native Knox integration" },
        { name: "Email Servers", description: "Exchange and Gmail sync" },
        { name: "VPN Services", description: "Corporate VPN integration" },
        { name: "Mobile Analytics", description: "Device usage analytics" },
        { name: "DLP Solutions", description: "Data loss prevention" },
      ]}
      roiBenefits={[
        {
          metric: "Security Incidents",
          improvement: "95% reduction",
          description: "Enforced security policies prevent breaches",
        },
        {
          metric: "Device Deployment",
          improvement: "80% faster",
          description: "Automated provisioning reduces setup time",
        },
        {
          metric: "Support Tickets",
          improvement: "60% reduction",
          description: "Remote management resolves issues faster",
        },
        {
          metric: "Compliance Cost",
          improvement: "50% savings",
          description: "Automated compliance reduces audit overhead",
        },
      ]}
      comparisonData={[
        {
          feature: "Device Capacity",
          basic: "100",
          standard: "1,000",
          premium: "Unlimited",
        },
        { feature: "Samsung Knox", basic: "✗", standard: "✓", premium: "✓" },
        {
          feature: "Policy Management",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        { feature: "Remote Wipe", basic: "✗", standard: "✓", premium: "✓" },
        {
          feature: "Asset Tracking",
          basic: "Basic",
          standard: "Advanced",
          premium: "Real-time",
        },
        {
          feature: "Compliance Reports",
          basic: "Manual",
          standard: "Auto",
          premium: "Real-time",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Dedicated",
        },
        { feature: "SLA", basic: "95%", standard: "99.5%", premium: "99.99%" },
      ]}
      securityCompliance={[
        "Samsung Knox Integration",
        "ISO 27001 Certification",
        "GDPR Compliance",
        "Device Encryption",
        "Secure Authentication",
        "DLP Capability",
        "Regular Audits",
        "Compliance Reporting",
        "Remote Wipe Function",
        "Incident Response Plan",
      ]}
    />
  );
}
