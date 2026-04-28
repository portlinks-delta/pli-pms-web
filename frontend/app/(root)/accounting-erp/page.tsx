"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  DollarSign,
  BarChart3,
  FileText,
  Shield,
  Users,
  Clock,
} from "lucide-react";

export default function AccountingERP() {
  return (
    <ProductDetailTemplate
      productName="Accounting ERP"
      productSubtitle="Industry-Specific Financial Management"
      description="Comprehensive accounting solution tailored for industry-specific needs with complete financial management capabilities."
      icon={DollarSign}
      overviewTitle="Industry-Tailored Accounting"
      overviewText="Manage your organization's finances with industry-specific accounting features including general ledger, accounts payable/receivable, and financial reporting."
      highlights={[
        "General ledger",
        "Financial reporting",
        "Tax compliance",
        "Multi-currency support",
      ]}
      features={[
        {
          icon: DollarSign,
          title: "Financial Management",
          description: "Complete financial accounting and management",
        },
        {
          icon: FileText,
          title: "Invoicing",
          description: "Professional invoicing and payment tracking",
        },
        {
          icon: BarChart3,
          title: "Financial Reports",
          description: "Generate comprehensive financial reports",
        },
        {
          icon: Shield,
          title: "Audit Trail",
          description: "Complete audit trail and compliance tracking",
        },
        {
          icon: Users,
          title: "Multi-User Support",
          description: "Support for multiple accounting team members",
        },
        {
          icon: Clock,
          title: "Real-time Updates",
          description: "Real-time financial data and updates",
        },
      ]}
      useCases={[
        {
          title: "Manufacturing Accounting",
          description: "Specialized accounting for manufacturing operations",
        },
        {
          title: "Trading Operations",
          description: "Manage trading and distribution accounting",
        },
        {
          title: "Service Providers",
          description: "Service-based business accounting",
        },
        {
          title: "Tax Compliance",
          description: "Ensure tax compliance and reporting",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹60,000",
          features: ["Single company", "Basic reporting", "Email support"],
        },
        {
          name: "Professional",
          price: "₹1,20,000",
          features: [
            "Multiple companies",
            "Advanced reports",
            "24/7 support",
            "Tax compliance module",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited companies",
            "Custom reports",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Streamline Your Accounting?"
      ctaText="Schedule a demo and see how our ERP simplifies financial management"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with 99.99% uptime" },
        { label: "API Rate Limit", value: "10,000 requests/hour" },
        { label: "Response Time", value: "<200ms average" },
        { label: "Max Companies", value: "Unlimited" },
        { label: "User Scalability", value: "100+ concurrent users" },
      ]}
      integrations={[
        {
          name: "Tally ERP 9",
          description: "Seamless data sync with existing Tally installations",
        },
        {
          name: "SAP",
          description: "Complete SAP integration for large enterprises",
        },
        {
          name: "Bank APIs",
          description: "Direct bank statement and reconciliation",
        },
        {
          name: "Payment Gateways",
          description: "Razorpay, Paytm, and other payment processors",
        },
        {
          name: "GST Compliance",
          description: "Automated GST returns and filing",
        },
        {
          name: "CRM Systems",
          description: "Sync customer and vendor data with CRM",
        },
      ]}
      roiBenefits={[
        {
          metric: "Billing Time Reduction",
          improvement: "75%",
          description: "Automated invoice generation and payment tracking",
        },
        {
          metric: "Accounting Error Reduction",
          improvement: "95%",
          description:
            "Automated reconciliation and audit trail prevents manual errors",
        },
        {
          metric: "Tax Compliance",
          improvement: "100%",
          description:
            "Automatic GST and tax calculations with regulatory updates",
        },
        {
          metric: "Cash Flow Visibility",
          improvement: "Real-time",
          description: "Instant financial dashboards and cash position reports",
        },
      ]}
      comparisonData={[
        { feature: "General Ledger", basic: "✓", standard: "✓", premium: "✓" },
        {
          feature: "Multi-currency Support",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Tax Compliance",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        {
          feature: "Bank Reconciliation",
          basic: "Manual",
          standard: "Auto",
          premium: "AI-powered",
        },
        {
          feature: "Financial Reports",
          basic: "Basic",
          standard: "Standard",
          premium: "Custom",
        },
        {
          feature: "Audit Trail",
          basic: "Basic",
          standard: "Complete",
          premium: "Complete",
        },
        {
          feature: "API Access",
          basic: "✗",
          standard: "Limited",
          premium: "Unlimited",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "Dedicated",
        },
      ]}
      securityCompliance={[
        "ISO 27001 Information Security Management",
        "ISO 9001 Quality Management System",
        "SOC 2 Type II Compliance",
        "GDPR Data Protection Compliance",
        "AES-256 End-to-End Encryption",
        "Regular Security Audits & Penetration Testing",
        "99.99% Data Backup & Disaster Recovery",
        "Multi-factor Authentication (MFA)",
        "Role-based Access Control (RBAC)",
        "Automated Compliance Updates",
      ]}
    />
  );
}
