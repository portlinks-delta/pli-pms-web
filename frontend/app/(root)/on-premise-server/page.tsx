"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Server, Users, Shield, BarChart3, Clock, Zap } from "lucide-react";

export default function OnPremiseServer() {
  return (
    <ProductDetailTemplate
      productName="On-Premise Server Setup"
      productSubtitle="Internal Server Infrastructure"
      description="Complete on-premise server setup and configuration for organizations preferring internal data management."
      icon={Server}
      overviewTitle="Internal Infrastructure Setup"
      overviewText="Plan, install, and configure on-premise servers with security, backup, and disaster recovery systems."
      highlights={[
        "Server hardware",
        "Network setup",
        "Security",
        "Backup systems",
      ]}
      features={[
        {
          icon: Server,
          title: "Hardware Selection",
          description: "Appropriate server hardware selection",
        },
        {
          icon: Shield,
          title: "Security Setup",
          description: "Firewalls and security configuration",
        },
        {
          icon: BarChart3,
          title: "Monitoring",
          description: "System monitoring and management",
        },
        {
          icon: Clock,
          title: "Backup",
          description: "Backup and disaster recovery setup",
        },
        {
          icon: Users,
          title: "Training",
          description: "Staff training and documentation",
        },
        {
          icon: Zap,
          title: "Maintenance",
          description: "Ongoing maintenance services",
        },
      ]}
      useCases={[
        {
          title: "Government Offices",
          description: "Government office server infrastructure",
        },
        { title: "Banks", description: "Banking infrastructure setup" },
        { title: "Hospitals", description: "Healthcare server infrastructure" },
        {
          title: "Large Enterprises",
          description: "Enterprise server infrastructure",
        },
      ]}
      pricingPlans={[
        {
          name: "Small Setup",
          price: "₹3,00,000",
          features: ["1-2 servers", "Basic network", "Installation only"],
        },
        {
          name: "Medium Setup",
          price: "₹8,00,000",
          features: ["3-5 servers", "Complete network", "Setup & training"],
          highlight: true,
        },
        {
          name: "Large Setup",
          price: "Custom",
          features: [
            "Multiple servers",
            "Complete infrastructure",
            "Support included",
          ],
        },
      ]}
      ctaHeading="Setup Your On-Premise Infrastructure?"
      ctaText="Schedule a consultation for complete server infrastructure planning and setup"
      technicalSpecs={[
        {
          label: "Server Options",
          value: "Dell, HP, Lenovo enterprise servers",
        },
        { label: "Storage", value: "Direct attached or SAN storage" },
        { label: "Network", value: "1Gbps to 10Gbps connectivity" },
        { label: "UPS Backup", value: "4-8 hour battery backup" },
        { label: "Cooling", value: "Data center grade cooling" },
        { label: "OS Support", value: "Windows Server, Linux, VMware" },
      ]}
      integrations={[
        { name: "Virtualization", description: "VMware, Hyper-V, KVM support" },
        { name: "Backup Systems", description: "VEEAM, Commvault integration" },
        { name: "Monitoring Tools", description: "Nagios, Zabbix setup" },
        { name: "Security Systems", description: "Firewall and IDS setup" },
        { name: "Network Devices", description: "Cisco, Juniper, Fortinet" },
        {
          name: "Database Servers",
          description: "Oracle, SQL Server, PostgreSQL",
        },
      ]}
      roiBenefits={[
        {
          metric: "Data Control",
          improvement: "100% control",
          description: "Complete ownership of infrastructure",
        },
        {
          metric: "Compliance",
          improvement: "Full compliance",
          description: "Meet government and regulatory requirements",
        },
        {
          metric: "Performance",
          improvement: "Ultra-low latency",
          description: "On-premise reduces network latency",
        },
        {
          metric: "Security",
          improvement: "Enterprise grade",
          description: "Complete control over security measures",
        },
      ]}
      comparisonData={[
        {
          feature: "Server Count",
          basic: "1-2",
          standard: "3-5",
          premium: "5+",
        },
        {
          feature: "Setup Included",
          basic: "Installation",
          standard: "Full setup",
          premium: "Full + Training",
        },
        {
          feature: "Backup System",
          basic: "✗",
          standard: "Basic",
          premium: "Advanced",
        },
        {
          feature: "Networking",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        {
          feature: "Security Setup",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        {
          feature: "Staff Training",
          basic: "✗",
          standard: "Basic",
          premium: "Complete",
        },
        {
          feature: "Support Period",
          basic: "Installation",
          standard: "3 months",
          premium: "12 months",
        },
        {
          feature: "Ongoing Maintenance",
          basic: "Extra cost",
          standard: "Optional",
          premium: "Included",
        },
      ]}
      securityCompliance={[
        "Physical Security Standards",
        "Data Center Best Practices",
        "Network Security Standards",
        "Firewall Configuration",
        "Intrusion Detection",
        "Backup & Recovery",
        "Access Control",
        "Audit Logging",
        "Disaster Recovery Plan",
        "Business Continuity",
      ]}
    />
  );
}
