"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  Truck,
  Globe,
  FileText,
  Users,
  TrendingUp,
  Shield,
} from "lucide-react";

export default function PortUserShipping() {
  return (
    <ProductDetailTemplate
      productName="Port User / Shipping Solution"
      productSubtitle="Vessel Agent Management"
      description="Complete solution for vessel agents, stevedores, CHA, import/export operators with end-to-end documentation and coordination."
      icon={Truck}
      overviewTitle="Unified Port User Management"
      overviewText="Manage operations for vessel agents, stevedores, CHA, and import/export operators with integrated documentation, coordination, and compliance tracking."
      highlights={[
        "Vessel agent management",
        "CHA operations support",
        "Stevedore coordination",
        "I/E documentation",
      ]}
      features={[
        {
          icon: FileText,
          title: "Document Management",
          description: "Centralized handling of shipping documents",
        },
        {
          icon: Users,
          title: "Multi-Party Coordination",
          description: "Seamless coordination between all stakeholders",
        },
        {
          icon: TrendingUp,
          title: "Performance Tracking",
          description: "Monitor vessel operations and efficiency",
        },
        {
          icon: Globe,
          title: "International Compliance",
          description: "Support for international shipping regulations",
        },
        {
          icon: Shield,
          title: "Secure Access",
          description: "Role-based access for different user types",
        },
        {
          icon: Truck,
          title: "Cargo Tracking",
          description: "Real-time cargo movement tracking",
        },
      ]}
      useCases={[
        {
          title: "Vessel Agent Operations",
          description: "Complete vessel agency management and documentation",
        },
        {
          title: "Stevedore Coordination",
          description: "Coordinate cargo loading and unloading operations",
        },
        {
          title: "CHA Services",
          description: "Customs house agent operations and clearance",
        },
        {
          title: "Import/Export Operations",
          description: "Manage I/E documentation and procedures",
        },
      ]}
      pricingPlans={[
        {
          name: "Basic",
          price: "₹60,000",
          features: [
            "Up to 10 users",
            "Basic document management",
            "Email support",
          ],
        },
        {
          name: "Professional",
          price: "₹1,20,000",
          features: [
            "Up to 50 users",
            "Advanced tracking",
            "24/7 support",
            "API access",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited users",
            "Custom workflows",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Simplify Your Port User Operations?"
      ctaText="Schedule a demo and explore how we streamline shipping and cargo operations"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with 99.99% uptime" },
        { label: "Concurrent Users", value: "500+ stakeholders" },
        { label: "Document Storage", value: "Unlimited with versioning" },
        { label: "API Rate Limit", value: "10,000 requests/hour" },
        { label: "Data Retention", value: "10 years archive" },
      ]}
      integrations={[
        {
          name: "Customs Systems",
          description: "Integration with customs portals",
        },
        {
          name: "Port Authority Systems",
          description: "Port community systems integration",
        },
        {
          name: "Bank APIs",
          description: "Payment and settlement integration",
        },
        {
          name: "Email Services",
          description: "Transactional email notifications",
        },
        {
          name: "Document Management",
          description: "Digital document handling",
        },
        {
          name: "Analytics Platform",
          description: "Business intelligence tools",
        },
      ]}
      roiBenefits={[
        {
          metric: "Documentation Time",
          improvement: "60% reduction",
          description:
            "Centralized document management eliminates manual coordination",
        },
        {
          metric: "Vessel Turnaround",
          improvement: "25% faster",
          description: "Streamlined operations reduce vessel waiting time",
        },
        {
          metric: "Compliance Issues",
          improvement: "95% fewer errors",
          description:
            "Automated compliance checking prevents regulatory issues",
        },
        {
          metric: "Operational Cost",
          improvement: "30% savings",
          description: "Efficient coordination reduces overhead",
        },
      ]}
      comparisonData={[
        {
          feature: "User Management",
          basic: "10",
          standard: "50",
          premium: "Unlimited",
        },
        {
          feature: "Document Storage",
          basic: "10GB",
          standard: "100GB",
          premium: "Unlimited",
        },
        {
          feature: "Compliance Tracking",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Customs Integration",
          basic: "Manual",
          standard: "API",
          premium: "Full",
        },
        {
          feature: "Real-time Tracking",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Multi-party Coordination",
          basic: "Limited",
          standard: "Full",
          premium: "Full",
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
        "GDPR Compliance",
        "Port Authority Compliance",
        "Customs Regulations Compliance",
        "AES-256 Encryption",
        "Document Authenticity Verification",
        "Regular Security Audits",
        "Complete Audit Trail",
        "Automated Backup Systems",
        "Data Privacy Protection",
      ]}
    />
  );
}
