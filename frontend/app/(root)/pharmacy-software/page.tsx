"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Package, BarChart3, Clock, Users, DollarSign, Zap } from "lucide-react";

export default function PharmacySoftware() {
  return (
    <ProductDetailTemplate
      productName="Pharmacy Software"
      productSubtitle="Pharmacy Operations Management"
      description="Complete pharmacy management system with inventory control, POS integration, and prescription management."
      icon={Package}
      overviewTitle="Efficient Pharmacy Operations"
      overviewText="Manage your pharmacy with integrated inventory tracking, point-of-sale system, prescription management, and detailed financial reporting."
      highlights={["Inventory management", "POS system", "Prescription tracking", "Financial reporting"]}
      features={[
        { icon: Package, title: "Inventory Management", description: "Track medicines and stock levels" },
        { icon: Clock, title: "Expiry Tracking", description: "Automatic expiry date tracking" },
        { icon: Users, title: "Customer Management", description: "Customer profiles and history" },
        { icon: DollarSign, title: "POS System", description: "Integrated point-of-sale billing" },
        { icon: BarChart3, title: "Reports", description: "Detailed pharmacy analytics" },
        { icon: Zap, title: "Doctor Integration", description: "Electronic prescription management" }
      ]}
      useCases={[
        { title: "Retail Pharmacy", description: "Manage retail pharmacy operations" },
        { title: "Hospital Pharmacy", description: "Hospital pharmacy management" },
        { title: "Drug Store", description: "Small drug store operations" },
        { title: "Wholesale Distribution", description: "Wholesale pharmacy distribution" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹40,000", features: ["Single outlet", "Basic POS", "Email support"] },
        { name: "Professional", price: "₹80,000", features: ["Multi-outlet", "Advanced reports", "24/7 support", "Insurance billing"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Unlimited outlets", "Custom features", "Dedicated support"] }
      ]}
      ctaHeading="Streamline Your Pharmacy?"
      ctaText="Schedule a demo and discover how to improve operations and profitability"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with real-time sync" },
        { label: "Pharmacy Outlets", value: "Unlimited support" },
        { label: "Concurrent Users", value: "100+ per outlet" },
        { label: "Item SKUs", value: "Unlimited inventory" },
        { label: "POS Throughput", value: "100 transactions/min" }
      ]}
      integrations={[
        { name: "Hospital Systems", description: "Patient and prescription data sync" },
        { name: "Insurance Portals", description: "Insurance claim submission" },
        { name: "Supplier Systems", description: "Automated purchase order management" },
        { name: "Doctor Platforms", description: "Electronic prescription integration" },
        { name: "Accounting Software", description: "Tally and accounting integration" },
        { name: "SMS/Email Services", description: "Customer notifications" }
      ]}
      roiBenefits={[
        {
          metric: "Inventory Carrying Cost",
          improvement: "20% reduction",
          description: "Better stock management prevents overstocking and expiry"
        },
        {
          metric: "Sales Processing Time",
          improvement: "70% faster",
          description: "Automated billing and payment processing"
        },
        {
          metric: "Expiry Losses",
          improvement: "85% reduction",
          description: "Automatic expiry tracking prevents product wastage"
        },
        {
          metric: "Transaction Accuracy",
          improvement: "99.8%",
          description: "Digital system eliminates manual billing errors"
        }
      ]}
      comparisonData={[
        { feature: "Pharmacy Outlets", basic: "1", standard: "5", premium: "Unlimited" },
        { feature: "Inventory Items", basic: "1,000", standard: "10,000", premium: "Unlimited" },
        { feature: "Expiry Tracking", basic: "Manual", standard: "Auto", premium: "Predictive" },
        { feature: "POS System", basic: "Basic", standard: "Advanced", premium: "Enterprise" },
        { feature: "Insurance Billing", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "Mobile App", basic: "✗", standard: "Read-only", premium: "Full control" },
        { feature: "Analytics", basic: "Basic", standard: "Advanced", premium: "Predictive" },
        { feature: "Support", basic: "Email", standard: "24/7", premium: "24/7 + Dedicated" }
      ]}
      securityCompliance={[
        "HIPAA Compliance for Healthcare",
        "ISO 27001 Information Security",
        "PCI DSS for Payment Processing",
        "GDPR Data Protection",
        "AES-256 Encryption",
        "Medicine Data Security",
        "Regular Security Audits",
        "Complete Audit Trails",
        "Patient Privacy Protection",
        "Automated Backup Systems"
      ]}
    />
  );
}
