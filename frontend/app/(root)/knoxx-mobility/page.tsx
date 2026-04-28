"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Smartphone, Shield, Users, BarChart3, Zap, Clock } from "lucide-react";

export default function KNOXXMobility() {
  return (
    <ProductDetailTemplate
      productName="KNOXX Enterprise Mobility Solutions"
      productSubtitle="Secure Mobile Enterprise Platform"
      description="Complete enterprise mobility platform with secure app distribution, device management, and workforce collaboration."
      icon={Smartphone}
      overviewTitle="Enterprise Mobile Solutions"
      overviewText="Enable secure enterprise mobility with comprehensive app management, device security, and collaboration tools."
      highlights={["App distribution", "Device security", "Collaboration", "Analytics"]}
      features={[
        { icon: Smartphone, title: "App Management", description: "Secure app distribution and management" },
        { icon: Shield, title: "Security", description: "Enterprise-grade security" },
        { icon: Users, title: "Collaboration", description: "Team communication tools" },
        { icon: BarChart3, title: "Analytics", description: "Usage analytics and reporting" },
        { icon: Zap, title: "Performance", description: "Optimized mobile performance" },
        { icon: Clock, title: "Support", description: "24/7 technical support" }
      ]}
      useCases={[
        { title: "Enterprise Workforce", description: "Mobile-first enterprise operations" },
        { title: "Field Teams", description: "Mobile app for field operations" },
        { title: "Customer Service", description: "Mobile customer support" },
        { title: "Remote Teams", description: "Remote team collaboration" }
      ]}
      pricingPlans={[
        { name: "Startup", price: "₹75,000", features: ["Up to 250 users", "Basic features", "Email support"] },
        { name: "Growth", price: "₹1,50,000", features: ["Up to 2500 users", "Advanced features", "24/7 support", "Analytics"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Unlimited users", "Custom features", "Dedicated support"] }
      ]}
      ctaHeading="Enable Mobile Workforce?"
      ctaText="Schedule a demo and see how KNOXX enables secure enterprise mobility"
      technicalSpecs={[
        { label: "Supported Platforms", value: "iOS 14+, Android 10+" },
        { label: "Device Capacity", value: "Unlimited devices" },
        { label: "App Installation", value: "100+ apps per device" },
        { label: "User Management", value: "Role-based access control" },
        { label: "API Rate Limit", value: "10,000 requests/hour" },
        { label: "Data Retention", value: "Configurable up to 5 years" }
      ]}
      integrations={[
        { name: "Active Directory", description: "Enterprise AD/LDAP integration" },
        { name: "MDM Solutions", description: "Samsung Knox and other MDM" },
        { name: "Email Clients", description: "Microsoft Exchange, Gmail integration" },
        { name: "VPN Services", description: "Corporate VPN integration" },
        { name: "Analytics Platforms", description: "Business intelligence tools" },
        { name: "DLP Solutions", description: "Data loss prevention integration" }
      ]}
      roiBenefits={[
        {
          metric: "Productivity",
          improvement: "35% increase",
          description: "Mobile apps enable remote workforce efficiency"
        },
        {
          metric: "Deployment Time",
          improvement: "80% faster",
          description: "Pre-built mobile solutions accelerate rollout"
        },
        {
          metric: "Security Incidents",
          improvement: "95% reduction",
          description: "Enterprise security controls prevent breaches"
        },
        {
          metric: "User Adoption",
          improvement: "90% rate",
          description: "Intuitive interface ensures high adoption"
        }
      ]}
      comparisonData={[
        { feature: "Supported Users", basic: "250", standard: "2,500", premium: "Unlimited" },
        { feature: "App Management", basic: "Basic", standard: "Advanced", premium: "Enterprise" },
        { feature: "Device Monitoring", basic: "✗", standard: "Basic", premium: "Advanced" },
        { feature: "Compliance Reporting", basic: "Manual", standard: "Auto", premium: "Real-time" },
        { feature: "Custom Apps", basic: "✗", standard: "Limited", premium: "Unlimited" },
        { feature: "Security Features", basic: "Basic", standard: "Advanced", premium: "Enterprise" },
        { feature: "Support", basic: "Email", standard: "24/7", premium: "24/7 + Dedicated" },
        { feature: "SLA Guarantee", basic: "95%", standard: "99.5%", premium: "99.99%" }
      ]}
      securityCompliance={[
        "Samsung Knox Integration",
        "ISO 27001 Security Standards",
        "GDPR Compliance",
        "Data Encryption (AES-256)",
        "Multi-factor Authentication",
        "Secure API with OAuth",
        "Regular Security Audits",
        "App Vetting Process",
        "Remote Wipe Capability",
        "Incident Response Plan"
      ]}
    />
  );
}
