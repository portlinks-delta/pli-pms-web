"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  Shield,
  Clock,
  Users,
  BarChart3,
  FileText,
  AlertCircle,
} from "lucide-react";

export default function VisitorManagement() {
  return (
    <ProductDetailTemplate
      productName="Visitor Management System"
      productSubtitle="Access Control Solution"
      description="Complete gate and facility access control system with visitor tracking, ID management, and security compliance."
      icon={Shield}
      overviewTitle="Secure Facility Access Management"
      overviewText="Control and track all facility access with our comprehensive visitor management system featuring ID generation, digital check-in/out, and compliance reporting."
      highlights={[
        "Digital check-in/out",
        "ID card generation",
        "Real-time alerts",
        "Compliance reporting",
      ]}
      features={[
        {
          icon: Shield,
          title: "Security Access Control",
          description: "Multi-level access control and authorization",
        },
        {
          icon: Clock,
          title: "Real-time Tracking",
          description: "Live visitor tracking and location monitoring",
        },
        {
          icon: FileText,
          title: "Automated Check-in",
          description: "Digital visitor registration and documentation",
        },
        {
          icon: AlertCircle,
          title: "Alert System",
          description: "Instant alerts for unauthorized access attempts",
        },
        {
          icon: Users,
          title: "Visitor Profiles",
          description: "Comprehensive visitor information database",
        },
        {
          icon: BarChart3,
          title: "Compliance Reports",
          description: "Generate compliance and audit reports",
        },
      ]}
      useCases={[
        {
          title: "Corporate Facilities",
          description: "Manage office building access and visitor tracking",
        },
        {
          title: "Industrial Sites",
          description: "Secure industrial facility access control",
        },
        {
          title: "Government Buildings",
          description: "Government facility security and compliance",
        },
        {
          title: "Port Facilities",
          description: "Port area access management and security",
        },
      ]}
      pricingPlans={[
        {
          name: "Basic",
          price: "₹40,000",
          features: ["Up to 5 gates", "Basic reporting", "Email support"],
        },
        {
          name: "Professional",
          price: "₹80,000",
          features: [
            "Up to 20 gates",
            "Advanced analytics",
            "24/7 support",
            "ID printing",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited gates",
            "Custom security rules",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Secure Your Facility Access?"
      ctaText="Schedule a demo and learn how our system enhances security and streamlines operations"
      technicalSpecs={[
        { label: "Platform", value: "Cloud and On-premise options" },
        { label: "Database", value: "PostgreSQL with real-time sync" },
        { label: "Gate Capacity", value: "Unlimited gates" },
        { label: "Concurrent Users", value: "500+ simultaneous" },
        { label: "ID Printer Support", value: "Thermal and inkjet printers" },
        { label: "System Uptime", value: "99.99% SLA" },
      ]}
      integrations={[
        {
          name: "Access Control Systems",
          description: "RFID and NFC gate integration",
        },
        {
          name: "ID Card Printers",
          description: "Thermal and inkjet printer support",
        },
        { name: "CCTV Systems", description: "Video surveillance integration" },
        { name: "Email Services", description: "Automated notifications" },
        { name: "SMS Gateway", description: "SMS-based alerts" },
        {
          name: "Analytics Platform",
          description: "Business intelligence tools",
        },
      ]}
      roiBenefits={[
        {
          metric: "Security Incidents",
          improvement: "90% reduction",
          description: "Real-time alerts prevent unauthorized access",
        },
        {
          metric: "Administrative Time",
          improvement: "75% reduction",
          description: "Automated check-in/out eliminates manual entry",
        },
        {
          metric: "Compliance Issues",
          improvement: "99% prevention",
          description:
            "Automated compliance reporting meets regulatory requirements",
        },
        {
          metric: "Visitor Processing",
          improvement: "10x faster",
          description: "Digital check-in process is instantaneous",
        },
      ]}
      comparisonData={[
        {
          feature: "Gates/Entry Points",
          basic: "5",
          standard: "20",
          premium: "Unlimited",
        },
        {
          feature: "Automated Check-in",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "ID Card Printing",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Real-time Alerts",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Compliance Reports",
          basic: "Monthly",
          standard: "Weekly",
          premium: "Daily",
        },
        {
          feature: "Access Control",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        {
          feature: "Analytics",
          basic: "Basic",
          standard: "Advanced",
          premium: "Predictive",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Onsite",
        },
      ]}
      securityCompliance={[
        "ISO 27001 Information Security",
        "GDPR Data Protection",
        "Physical Security Standards",
        "AES-256 Encryption",
        "Visitor Data Privacy",
        "Access Log Integrity",
        "Regular Security Audits",
        "Complete Audit Trails",
        "Automated Backup Systems",
        "Incident Response Plan",
      ]}
    />
  );
}
