"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  Server as ServerIcon,
  Shield,
  Zap,
  BarChart3,
  Clock,
  Users,
} from "lucide-react";

const Server = (() => {
  const SVG = require("lucide-react").Zap;
  return SVG;
})();

export default function ManagedVPS() {
  return (
    <ProductDetailTemplate
      productName="Managed VPS"
      productSubtitle="Virtual Private Server Hosting"
      description="Managed VPS hosting with full server management, security, and 24/7 monitoring for your applications."
      icon={ServerIcon}
      overviewTitle="Reliable VPS Hosting"
      overviewText="Deploy your applications on managed VPS with automatic backups, security patches, and dedicated support."
      highlights={[
        "SSD storage",
        "Root access",
        "DDoS protection",
        "Daily backups",
      ]}
      features={[
        {
          icon: Zap,
          title: "Performance",
          description: "SSD storage and fast connectivity",
        },
        {
          icon: Shield,
          title: "Security",
          description: "Firewall and DDoS protection",
        },
        {
          icon: Clock,
          title: "Management",
          description: "Full server management included",
        },
        {
          icon: Users,
          title: "Support",
          description: "24/7 technical support",
        },
        {
          icon: BarChart3,
          title: "Monitoring",
          description: "Server monitoring and alerting",
        },
        {
          icon: Zap,
          title: "Scalability",
          description: "Easy resource scaling",
        },
      ]}
      useCases={[
        {
          title: "Web Applications",
          description: "Host web applications and websites",
        },
        {
          title: "Development",
          description: "Development and staging environments",
        },
        { title: "Email Server", description: "Email hosting and management" },
        {
          title: "Database Server",
          description: "Database hosting and backup",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹500/month",
          features: ["1GB RAM", "20GB SSD", "1 CPU"],
        },
        {
          name: "Professional",
          price: "₹1200/month",
          features: ["4GB RAM", "80GB SSD", "2 CPU", "24/7 support"],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "₹3000/month",
          features: ["16GB RAM", "320GB SSD", "4 CPU", "Dedicated support"],
        },
      ]}
      ctaHeading="Host Your Application?"
      ctaText="Sign up for managed VPS hosting and get your application online today"
      technicalSpecs={[
        { label: "Processor", value: "Dedicated CPU cores" },
        { label: "RAM", value: "1GB to 32GB options" },
        { label: "Storage", value: "20GB to 320GB SSD" },
        { label: "Bandwidth", value: "1Gbps uplink" },
        { label: "Uptime SLA", value: "99.9% guaranteed" },
        { label: "OS Options", value: "Linux, Windows Server" },
      ]}
      integrations={[
        {
          name: "Control Panel",
          description: "cPanel, Plesk, or custom panels",
        },
        { name: "Database Servers", description: "MySQL, PostgreSQL, MongoDB" },
        { name: "Email Servers", description: "Email hosting and management" },
        {
          name: "Backup Services",
          description: "Automated backup and recovery",
        },
        {
          name: "Monitoring Tools",
          description: "Server monitoring and alerts",
        },
        {
          name: "Security Tools",
          description: "Firewall and intrusion detection",
        },
      ]}
      roiBenefits={[
        {
          metric: "Performance",
          improvement: "300% faster",
          description: "Dedicated resources vs shared hosting",
        },
        {
          metric: "Management Time",
          improvement: "90% reduction",
          description: "Fully managed server eliminates admin tasks",
        },
        {
          metric: "Scalability",
          improvement: "Unlimited",
          description: "Easy resource upgrades as needed",
        },
        {
          metric: "Reliability",
          improvement: "99.9% uptime",
          description: "Redundant infrastructure ensures availability",
        },
      ]}
      comparisonData={[
        { feature: "RAM", basic: "1GB", standard: "4GB", premium: "16GB+" },
        {
          feature: "Storage",
          basic: "20GB",
          standard: "80GB",
          premium: "320GB",
        },
        { feature: "CPU Cores", basic: "1", standard: "2", premium: "4+" },
        {
          feature: "Bandwidth",
          basic: "1Gbps",
          standard: "1Gbps",
          premium: "10Gbps",
        },
        {
          feature: "Backups",
          basic: "Weekly",
          standard: "Daily",
          premium: "Hourly",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Phone",
        },
        {
          feature: "Managed Services",
          basic: "Basic",
          standard: "Full",
          premium: "Full + Custom",
        },
        {
          feature: "Uptime Guarantee",
          basic: "99.5%",
          standard: "99.9%",
          premium: "99.99%",
        },
      ]}
      securityCompliance={[
        "Firewall Protection",
        "DDoS Mitigation",
        "Intrusion Detection",
        "SSL/TLS Support",
        "Automated Backups",
        "Data Encryption",
        "Regular Security Patches",
        "Disaster Recovery",
        "Compliance Certifications",
        "Security Audits",
      ]}
    />
  );
}
