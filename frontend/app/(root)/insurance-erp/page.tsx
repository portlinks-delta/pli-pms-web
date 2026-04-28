"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Shield, BarChart3, FileText, Users, Clock, Zap } from "lucide-react";

export default function InsuranceERP() {
  return (
    <ProductDetailTemplate
      productName="Insurance ERP"
      productSubtitle="Policy & Claims Management"
      description="Comprehensive insurance management system supporting general insurance, life insurance, and advanced claims management."
      icon={Shield}
      overviewTitle="Complete Insurance Operations"
      overviewText="Manage all insurance operations with integrated policy management, claims processing, and financial reporting for general and life insurance businesses."
      highlights={[
        "Policy management",
        "Claims processing",
        "Customer portal",
        "Financial reporting",
      ]}
      features={[
        {
          icon: FileText,
          title: "Policy Management",
          description: "Complete policy lifecycle management",
        },
        {
          icon: Clock,
          title: "Claims Processing",
          description: "Streamlined claims intake and processing",
        },
        {
          icon: BarChart3,
          title: "Financial Analytics",
          description: "Premium and claims analytics",
        },
        {
          icon: Users,
          title: "Agent Management",
          description: "Manage agent commissions and performance",
        },
        {
          icon: Zap,
          title: "Fast Processing",
          description: "Quick claim settlement and approvals",
        },
        {
          icon: Shield,
          title: "Compliance",
          description: "Regulatory compliance and reporting",
        },
      ]}
      useCases={[
        {
          title: "General Insurance",
          description: "Manage general insurance policies and claims",
        },
        {
          title: "Life Insurance",
          description: "Advanced life insurance and policy management",
        },
        {
          title: "Claims Settlement",
          description: "Process claims efficiently and quickly",
        },
        {
          title: "Agent Network",
          description: "Manage distributed agent networks",
        },
      ]}
      pricingPlans={[
        {
          name: "Basic",
          price: "₹80,000",
          features: ["General (Basic)", "Up to 1000 policies", "Email support"],
        },
        {
          name: "Advanced",
          price: "₹1,60,000",
          features: [
            "General (Advanced)",
            "Unlimited policies",
            "24/7 support",
            "Claims module",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Life Insurance (Advanced)",
            "Multi-product",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Modernize Your Insurance Operations?"
      ctaText="Schedule a demo and learn how we streamline policy and claims management"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with 99.99% uptime" },
        { label: "Policy Records", value: "Unlimited storage" },
        { label: "Concurrent Users", value: "500+ staff" },
        { label: "API Rate Limit", value: "5,000 requests/hour" },
        { label: "Data Retention", value: "7 years minimum" },
      ]}
      integrations={[
        {
          name: "Banking Systems",
          description: "Direct integration with bank settlement",
        },
        {
          name: "GST Compliance",
          description: "Automated GST returns and filing",
        },
        {
          name: "Email Systems",
          description: "Transactional email for policy communications",
        },
        {
          name: "SMS Gateway",
          description: "SMS notifications for claims and renewals",
        },
        {
          name: "Analytics Platform",
          description: "Business intelligence integration",
        },
        {
          name: "Document Management",
          description: "Digital document and file management",
        },
      ]}
      roiBenefits={[
        {
          metric: "Claims Processing Time",
          improvement: "70% faster",
          description:
            "Automated claim validation and processing reduces cycle time",
        },
        {
          metric: "Administrative Cost",
          improvement: "40% reduction",
          description: "Automated workflows reduce manual processing",
        },
        {
          metric: "Policy Renewals",
          improvement: "85% automated",
          description: "Automatic renewal reminders and processing",
        },
        {
          metric: "Customer Satisfaction",
          improvement: "4.6/5 rating",
          description: "Faster claim settlement improves customer experience",
        },
      ]}
      comparisonData={[
        {
          feature: "Policy Management",
          basic: "✓",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Max Policies",
          basic: "1,000",
          standard: "Unlimited",
          premium: "Unlimited",
        },
        { feature: "Claims Module", basic: "✗", standard: "✓", premium: "✓" },
        {
          feature: "Agent Management",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Analytics",
          basic: "Basic",
          standard: "Advanced",
          premium: "Predictive",
        },
        {
          feature: "Compliance Reports",
          basic: "Manual",
          standard: "Auto",
          premium: "Real-time",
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
          premium: "24/7 + Dedicated",
        },
      ]}
      securityCompliance={[
        "ISO 27001 Information Security",
        "IRDAI Compliance Standards",
        "SOC 2 Type II Certification",
        "GDPR Data Protection",
        "AES-256 Encryption",
        "PCI DSS for payments",
        "Regular Security Audits",
        "Complete Audit Trail",
        "Disaster Recovery Plan",
        "Role-based Access Control",
      ]}
    />
  );
}
