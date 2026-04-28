"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Package, Zap, Shield, BarChart3, Users, Clock } from "lucide-react";

export default function FASTagPEP() {
  return (
    <ProductDetailTemplate
      productName="FASTag-Enabled PEP & GOS"
      productSubtitle="Electronic Payment Solution"
      description="Integrated FASTag-enabled payment and toll management system with real-time processing and digital documentation."
      icon={Package}
      overviewTitle="Streamlined Electronic Payment System"
      overviewText="Manage toll collections and vessel payments with FASTag integration. Our system ensures seamless, transparent transactions with complete digital record-keeping."
      highlights={[
        "FASTag integration",
        "Real-time payment processing",
        "Automated toll management",
        "Digital documentation",
      ]}
      features={[
        {
          icon: Zap,
          title: "Fast Processing",
          description: "Instant payment processing with minimal delays",
        },
        {
          icon: Shield,
          title: "Secure Transactions",
          description: "Enterprise-grade encryption and security protocols",
        },
        {
          icon: BarChart3,
          title: "Transaction Reports",
          description: "Detailed analytics and financial reports",
        },
        {
          icon: Users,
          title: "Multi-User Access",
          description: "Role-based access control for operations",
        },
        {
          icon: Clock,
          title: "Real-time Tracking",
          description: "Live payment status and reconciliation",
        },
        {
          icon: Package,
          title: "Integration Ready",
          description: "Seamless integration with existing systems",
        },
      ]}
      useCases={[
        {
          title: "Vessel Payments",
          description: "Manage vessel-related payment collections efficiently",
        },
        {
          title: "Toll Collections",
          description: "Automated toll gate management and collections",
        },
        {
          title: "Service Charges",
          description: "Track and manage various port service charges",
        },
        {
          title: "Financial Reconciliation",
          description: "Daily settlement and reconciliation of payments",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹40,000",
          features: [
            "Up to 5 payment terminals",
            "Basic reporting",
            "Email support",
          ],
        },
        {
          name: "Professional",
          price: "₹80,000",
          features: [
            "Up to 20 terminals",
            "Advanced analytics",
            "24/7 support",
            "API access",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited terminals",
            "Custom integrations",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Ready to Modernize Your Payment System?"
      ctaText="Schedule a demo and see how FASTag integration can improve your operations"
      technicalSpecs={[
        { label: "Payment Processing", value: "Real-time with <2s latency" },
        { label: "Transaction Volume", value: "10,000+ transactions/day" },
        { label: "Settlement Cycle", value: "T+1 automatic settlement" },
        { label: "Encryption", value: "AES-256 & PCI-DSS 3.2" },
        { label: "System Uptime", value: "99.99% SLA" },
        { label: "Data Storage", value: "5 years with audit trail" },
      ]}
      integrations={[
        {
          name: "FASTag System",
          description: "Direct NHAI FASTag integration",
        },
        {
          name: "Bank APIs",
          description: "Automated settlement with bank accounts",
        },
        {
          name: "Accounting Software",
          description: "Integration with Tally and SAP",
        },
        {
          name: "Toll Operators",
          description: "Direct toll gate system integration",
        },
        { name: "E-commerce", description: "Payment gateway integration" },
        { name: "Mobile Apps", description: "iOS and Android app integration" },
      ]}
      roiBenefits={[
        {
          metric: "Processing Time",
          improvement: "95% faster",
          description: "Instant payment processing vs manual toll collections",
        },
        {
          metric: "Operational Cost",
          improvement: "40% reduction",
          description: "Eliminate manual toll collection staff and processes",
        },
        {
          metric: "Collection Accuracy",
          improvement: "100%",
          description: "Automated system eliminates cash handling errors",
        },
        {
          metric: "Revenue Recognition",
          improvement: "Daily reconciliation",
          description: "Real-time visibility into payment collections",
        },
      ]}
      comparisonData={[
        { feature: "FASTag Support", basic: "✓", standard: "✓", premium: "✓" },
        {
          feature: "Payment Terminals",
          basic: "5",
          standard: "20",
          premium: "Unlimited",
        },
        {
          feature: "Settlement Cycle",
          basic: "T+2",
          standard: "T+1",
          premium: "Real-time",
        },
        {
          feature: "Reporting",
          basic: "Daily",
          standard: "Hourly",
          premium: "Real-time",
        },
        {
          feature: "Integration",
          basic: "Manual",
          standard: "API",
          premium: "Full",
        },
        {
          feature: "Dispute Resolution",
          basic: "Manual",
          standard: "Auto",
          premium: "Dedicated",
        },
        {
          feature: "Compliance Reports",
          basic: "Monthly",
          standard: "Weekly",
          premium: "Daily",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Onsite",
        },
      ]}
      securityCompliance={[
        "PCI DSS Level 1 Compliance",
        "AES-256 Encryption Standard",
        "ISO 27001 Information Security",
        "NHAI FASTag Compliance",
        "RBI Payment Gateway Approval",
        "Multi-factor Authentication",
        "Regular Penetration Testing",
        "Complete Audit Trail Logging",
        "Disaster Recovery Plan",
        "Data Backup Every 4 Hours",
      ]}
    />
  );
}
