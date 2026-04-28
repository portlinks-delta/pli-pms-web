"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, BarChart3, Users, Shield, Clock, FileText } from "lucide-react";

export default function CustomERPDevelopment() {
  return (
    <ProductDetailTemplate
      productName="Custom ERP Development"
      productSubtitle="Industry-Tailored ERP Solutions"
      description="Develop custom ERP systems tailored to your specific business needs and industry requirements."
      icon={Zap}
      overviewTitle="Build Your Enterprise System"
      overviewText="Design and develop custom ERP systems that perfectly fit your business processes without compromising on scalability and performance."
      highlights={[
        "Custom workflows",
        "Industry-specific",
        "Scalable architecture",
        "Integration ready",
      ]}
      features={[
        {
          icon: Zap,
          title: "Custom Workflows",
          description: "Tailored to your business processes",
        },
        {
          icon: BarChart3,
          title: "Business Intelligence",
          description: "Advanced analytics and reporting",
        },
        {
          icon: Users,
          title: "User Management",
          description: "Role-based access and permissions",
        },
        {
          icon: Shield,
          title: "Security",
          description: "Enterprise security standards",
        },
        {
          icon: FileText,
          title: "Document Management",
          description: "Digital document handling",
        },
        {
          icon: Clock,
          title: "Integration",
          description: "Integrate with existing systems",
        },
      ]}
      useCases={[
        {
          title: "Manufacturing",
          description: "Custom ERP for manufacturing industry",
        },
        { title: "Retail", description: "Retail and distribution ERP" },
        { title: "Healthcare", description: "Healthcare industry ERP systems" },
        { title: "Logistics", description: "Logistics and supply chain ERP" },
      ]}
      pricingPlans={[
        {
          name: "Basic",
          price: "₹3,00,000",
          features: ["Single module", "Basic integration", "3 months support"],
        },
        {
          name: "Professional",
          price: "₹7,00,000",
          features: [
            "Multiple modules",
            "Full integration",
            "6 months support",
            "Training",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: ["Full ERP platform", "1 year support", "Dedicated team"],
        },
      ]}
      ctaHeading="Develop Your Custom ERP?"
      ctaText="Schedule a consultation to discuss your ERP requirements and business needs"
      technicalSpecs={[
        { label: "Development Stack", value: "React, Node.js, PostgreSQL" },
        {
          label: "Architecture",
          value: "Microservices with Docker & Kubernetes",
        },
        { label: "Deployment", value: "Cloud (AWS, Azure, GCP) or On-Premise" },
        { label: "UI/UX Framework", value: "Responsive Web & Mobile Apps" },
        {
          label: "Scalability",
          value: "Multi-tenant capable with auto-scaling",
        },
        { label: "Support", value: "24/7 technical support included" },
      ]}
      integrations={[
        {
          name: "SAP Integration",
          description: "Seamless data sync with SAP systems",
        },
        {
          name: "Legacy System APIs",
          description: "Connect with existing enterprise systems",
        },
        {
          name: "Payment Gateways",
          description: "Stripe, PayPal, and bank integration",
        },
        {
          name: "Email Services",
          description: "Automated email notifications and reports",
        },
        {
          name: "Cloud Storage",
          description: "AWS S3, Google Drive, OneDrive support",
        },
        {
          name: "CRM Systems",
          description: "Salesforce and other CRM integrations",
        },
      ]}
      roiBenefits={[
        {
          metric: "Process Automation",
          improvement: "60-70% reduction",
          description:
            "Eliminate manual tasks and streamline business processes",
        },
        {
          metric: "Time to Market",
          improvement: "50% faster",
          description: "Rapid deployment with agile development methodology",
        },
        {
          metric: "Operational Costs",
          improvement: "35% savings",
          description: "Reduced manual work and improved resource utilization",
        },
        {
          metric: "Data Accuracy",
          improvement: "99.9%",
          description: "Centralized database eliminates data inconsistencies",
        },
      ]}
      comparisonData={[
        {
          feature: "Custom Development",
          basic: "Limited",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Multi-tenant Architecture",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Mobile App",
          basic: "Web Only",
          standard: "iOS + Android",
          premium: "iOS + Android",
        },
        {
          feature: "API Development",
          basic: "Basic REST",
          standard: "Full REST + GraphQL",
          premium: "Full REST + GraphQL",
        },
        {
          feature: "Development Time",
          basic: "3-6 months",
          standard: "6-12 months",
          premium: "12+ months",
        },
        {
          feature: "Dedicated Team",
          basic: "Shared",
          standard: "Shared",
          premium: "Dedicated",
        },
        {
          feature: "Post-Launch Support",
          basic: "3 months",
          standard: "6 months",
          premium: "12 months",
        },
        {
          feature: "Customization Rounds",
          basic: "2",
          standard: "5",
          premium: "Unlimited",
        },
      ]}
      securityCompliance={[
        "ISO 27001 Information Security Certification",
        "OWASP Top 10 Vulnerability Prevention",
        "PCI DSS Compliance for payment processing",
        "HIPAA Compliance for healthcare data",
        "GDPR & CCPA Data Privacy Compliance",
        "End-to-End Encryption (TLS 1.3)",
        "Regular Penetration Testing & Audits",
        "Role-Based Access Control (RBAC)",
        "Two-Factor Authentication (2FA)",
        "Secure API with Rate Limiting",
      ]}
    />
  );
}
