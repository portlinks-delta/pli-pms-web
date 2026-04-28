"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  Package,
  Users,
  BarChart3,
  Clock,
  DollarSign,
  Zap,
} from "lucide-react";

export default function SweetShopERP() {
  return (
    <ProductDetailTemplate
      productName="Sweet Shop ERP"
      productSubtitle="Confectionery Management System"
      description="Specialized ERP for sweet and confectionery businesses with production, inventory, and sales management."
      icon={Package}
      overviewTitle="Manage Your Confectionery Business"
      overviewText="Comprehensive system designed specifically for sweet shops with production planning, recipe management, inventory control, and point-of-sale integration."
      highlights={[
        "Recipe management",
        "Production planning",
        "Inventory control",
        "Sales tracking",
      ]}
      features={[
        {
          icon: Clock,
          title: "Production Scheduling",
          description: "Plan and schedule sweet production efficiently",
        },
        {
          icon: Package,
          title: "Ingredient Tracking",
          description: "Manage ingredients and raw materials",
        },
        {
          icon: DollarSign,
          title: "Sales Management",
          description: "Integrated POS and sales tracking",
        },
        {
          icon: Users,
          title: "Staff Management",
          description: "Employee and staff management system",
        },
        {
          icon: BarChart3,
          title: "Profitability Analysis",
          description: "Track profit margins and costs",
        },
        {
          icon: Zap,
          title: "Quick Reporting",
          description: "Generate quick performance reports",
        },
      ]}
      useCases={[
        {
          title: "Daily Production",
          description: "Plan and execute daily sweet production",
        },
        {
          title: "Special Orders",
          description: "Manage custom orders and special requests",
        },
        {
          title: "Inventory Management",
          description: "Track fresh ingredients and stock",
        },
        {
          title: "Sales Tracking",
          description: "Monitor daily sales and trends",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹40,000",
          features: ["Single outlet", "Basic POS", "Email support"],
        },
        {
          name: "Professional",
          price: "₹80,000",
          features: [
            "Multi-outlet",
            "Advanced reporting",
            "24/7 support",
            "Recipe manager",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited outlets",
            "Custom features",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Scale Your Sweet Shop Business?"
      ctaText="Schedule a demo and see how our system improves efficiency and profitability"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with real-time sync" },
        { label: "Outlets", value: "Unlimited support" },
        { label: "Concurrent Users", value: "50+ per outlet" },
        { label: "Recipe Items", value: "Unlimited SKUs" },
        { label: "POS Throughput", value: "100 transactions/min" },
      ]}
      integrations={[
        {
          name: "Ingredient Suppliers",
          description: "Automated purchase ordering",
        },
        {
          name: "Accounting Software",
          description: "Tally and accounting sync",
        },
        {
          name: "Payment Gateways",
          description: "Multiple payment processor support",
        },
        { name: "SMS/Email Services", description: "Customer notifications" },
        { name: "Mobile POS", description: "Mobile payment and ordering" },
        {
          name: "Analytics Platform",
          description: "Business intelligence tools",
        },
      ]}
      roiBenefits={[
        {
          metric: "Production Efficiency",
          improvement: "40% increase",
          description:
            "Recipe management and production scheduling optimization",
        },
        {
          metric: "Ingredient Waste",
          improvement: "30% reduction",
          description: "Better inventory tracking prevents spoilage",
        },
        {
          metric: "Profit Margin",
          improvement: "15% improvement",
          description: "Cost tracking and pricing optimization",
        },
        {
          metric: "Daily Sales Speed",
          improvement: "50% faster checkout",
          description: "Integrated POS system streamlines transactions",
        },
      ]}
      comparisonData={[
        { feature: "Outlets", basic: "1", standard: "5", premium: "Unlimited" },
        {
          feature: "Recipe Management",
          basic: "Manual",
          standard: "Automated",
          premium: "AI-optimized",
        },
        {
          feature: "Ingredient Tracking",
          basic: "Basic",
          standard: "Advanced",
          premium: "Real-time",
        },
        {
          feature: "POS System",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        {
          feature: "Staff Management",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Analytics",
          basic: "Daily",
          standard: "Real-time",
          premium: "Predictive",
        },
        {
          feature: "Mobile App",
          basic: "✗",
          standard: "Read-only",
          premium: "Full control",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Dedicated",
        },
      ]}
      securityCompliance={[
        "ISO 27001 Information Security",
        "Food Safety Compliance",
        "PCI DSS for Payments",
        "GDPR Data Protection",
        "AES-256 Encryption",
        "Recipe Confidentiality",
        "Regular Security Audits",
        "Complete Audit Trails",
        "Automated Backup Systems",
        "Incident Response Plan",
      ]}
    />
  );
}
