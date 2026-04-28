"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  Wrench,
  Clock,
  Users,
  BarChart3,
  FileText,
  DollarSign,
} from "lucide-react";

export default function RepairShopERP() {
  return (
    <ProductDetailTemplate
      productName="Repair Shop ERP"
      productSubtitle="Service Management System"
      description="Complete service and repair management system for automotive and equipment repair shops."
      icon={Wrench}
      overviewTitle="Streamline Service Operations"
      overviewText="Manage your repair shop with integrated work order management, spare parts tracking, technician scheduling, and billing system."
      highlights={[
        "Work order management",
        "Spare parts tracking",
        "Technician scheduling",
        "Billing system",
      ]}
      features={[
        {
          icon: Wrench,
          title: "Work Order Management",
          description: "Manage repair jobs from intake to completion",
        },
        {
          icon: Clock,
          title: "Service Scheduling",
          description: "Schedule technicians and service slots",
        },
        {
          icon: FileText,
          title: "Job Documentation",
          description: "Complete job documentation and tracking",
        },
        {
          icon: Users,
          title: "Technician Management",
          description: "Track technician skills and availability",
        },
        {
          icon: DollarSign,
          title: "Billing System",
          description: "Generate invoices and manage payments",
        },
        {
          icon: BarChart3,
          title: "Performance Metrics",
          description: "Track shop performance and profitability",
        },
      ]}
      useCases={[
        {
          title: "Automotive Repairs",
          description: "Manage vehicle repair operations",
        },
        {
          title: "Equipment Maintenance",
          description: "Track equipment repair and maintenance",
        },
        {
          title: "Customer Service",
          description: "Manage customer requests and complaints",
        },
        {
          title: "Spare Parts",
          description: "Manage spare parts inventory and costs",
        },
      ]}
      pricingPlans={[
        {
          name: "Startup",
          price: "₹50,000",
          features: [
            "Up to 5 technicians",
            "Basic work orders",
            "Email support",
          ],
        },
        {
          name: "Professional",
          price: "₹1,00,000",
          features: [
            "Up to 20 technicians",
            "Advanced scheduling",
            "24/7 support",
            "Billing module",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited technicians",
            "Multi-location",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Optimize Your Repair Operations?"
      ctaText="Schedule a demo and learn how to improve service delivery and profitability"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with real-time sync" },
        { label: "Technicians", value: "Unlimited support" },
        { label: "Concurrent Users", value: "50+ per location" },
        { label: "Job Orders", value: "Unlimited tracking" },
        { label: "Mobile Access", value: "Full iOS & Android support" },
      ]}
      integrations={[
        {
          name: "Spare Parts Suppliers",
          description: "Automatic inventory ordering",
        },
        {
          name: "Accounting Software",
          description: "Tally and SAP integration",
        },
        { name: "SMS/Email Gateway", description: "Customer notifications" },
        { name: "Payment Gateways", description: "Online payment processing" },
        { name: "Mobile Apps", description: "iOS and Android mobile access" },
        {
          name: "Analytics Platform",
          description: "Business intelligence tools",
        },
      ]}
      roiBenefits={[
        {
          metric: "Job Completion Rate",
          improvement: "30% faster",
          description: "Better scheduling reduces job turnaround time",
        },
        {
          metric: "Service Accuracy",
          improvement: "98%",
          description: "Standardized work orders reduce rework",
        },
        {
          metric: "Parts Management",
          improvement: "25% cost reduction",
          description: "Optimized inventory prevents stock-outs",
        },
        {
          metric: "Revenue Per Technician",
          improvement: "35% increase",
          description: "Better utilization and scheduling",
        },
      ]}
      comparisonData={[
        {
          feature: "Technician Slots",
          basic: "5",
          standard: "20",
          premium: "Unlimited",
        },
        {
          feature: "Work Order Management",
          basic: "Manual",
          standard: "Automated",
          premium: "AI-scheduled",
        },
        {
          feature: "Spare Parts Module",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Scheduling",
          basic: "Basic",
          standard: "Advanced",
          premium: "AI-optimized",
        },
        {
          feature: "Mobile App",
          basic: "✗",
          standard: "Basic",
          premium: "Full",
        },
        {
          feature: "Billing Automation",
          basic: "Manual",
          standard: "Semi-auto",
          premium: "Full auto",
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
        "PCI DSS for Payment Processing",
        "GDPR Data Protection",
        "AES-256 Encryption",
        "Technician Background Verification",
        "Customer Data Privacy",
        "Regular Security Audits",
        "Complete Audit Trails",
        "Automated Backup Systems",
        "Incident Response Plan",
      ]}
    />
  );
}
