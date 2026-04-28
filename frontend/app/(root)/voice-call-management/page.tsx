"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Phone, Users, BarChart3, Clock, Zap, Shield } from "lucide-react";

export default function VoiceCallManagement() {
  return (
    <ProductDetailTemplate
      productName="Voice Call Management"
      productSubtitle="Business Call Solutions"
      description="VoIP and voice call management system for business communications with call recording and analytics."
      icon={Phone}
      overviewTitle="Manage Your Business Calls"
      overviewText="Professional voice call management with IVR, call recording, routing, and comprehensive analytics."
      highlights={["IVR system", "Call recording", "Call routing", "Analytics"]}
      features={[
        { icon: Phone, title: "VoIP System", description: "VoIP phone system for business" },
        { icon: Users, title: "Call Routing", description: "Intelligent call routing" },
        { icon: BarChart3, title: "Analytics", description: "Call analytics and reports" },
        { icon: Clock, title: "Call Recording", description: "Automatic call recording" },
        { icon: Zap, title: "IVR", description: "Interactive voice response system" },
        { icon: Shield, title: "Security", description: "Secure call encryption" }
      ]}
      useCases={[
        { title: "Customer Support", description: "Manage customer support calls" },
        { title: "Sales Calls", description: "Sales team call management" },
        { title: "Call Center", description: "Full call center operations" },
        { title: "Support Hotline", description: "Customer support hotline" }
      ]}
      pricingPlans={[
        { name: "Startup", price: "₹500/month", features: ["Up to 5 lines", "Call recording", "Basic IVR"] },
        { name: "Growth", price: "₹1500/month", features: ["Up to 20 lines", "Advanced IVR", "Analytics"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Unlimited lines", "Custom features", "Dedicated support"] }
      ]}
      ctaHeading="Setup Your Voice System?"
      ctaText="Get professional voice call management for your business"
      technicalSpecs={[
        { label: "Phone Lines", value: "Up to 1000+ concurrent lines" },
        { label: "Call Quality", value: "HD voice with HD codec" },
        { label: "Recording", value: "Automatic call recording" },
        { label: "Storage", value: "5 years retention standard" },
        { label: "Uptime SLA", value: "99.9% guaranteed" },
        { label: "Integration", value: "CRM and business app integration" }
      ]}
      integrations={[
        { name: "CRM Systems", description: "Salesforce, HubSpot, Zoho integration" },
        { name: "PBX Systems", description: "Avaya, Cisco, ShoreTel compatibility" },
        { name: "Soft Clients", description: "Desktop and mobile soft phone apps" },
        { name: "IVR", description: "Automated voice response systems" },
        { name: "Analytics Platforms", description: "Call analytics and reporting" },
        { name: "Call Recording", description: "Compliance-ready call recording" }
      ]}
      roiBenefits={[
        {
          metric: "Communication Cost",
          improvement: "50% savings",
          description: "VoIP is significantly cheaper than traditional phones"
        },
        {
          metric: "Customer Experience",
          improvement: "40% improvement",
          description: "Intelligent routing connects customers faster"
        },
        {
          metric: "Agent Productivity",
          improvement: "35% increase",
          description: "Better tools and automation improve efficiency"
        },
        {
          metric: "Compliance",
          improvement: "100% adherence",
          description: "Automatic recording supports compliance requirements"
        }
      ]}
      comparisonData={[
        { feature: "Concurrent Lines", basic: "5", standard: "20", premium: "50+" },
        { feature: "Call Recording", basic: "Manual", standard: "Auto", premium: "Auto" },
        { feature: "IVR Features", basic: "Basic", standard: "Advanced", premium: "Custom" },
        { feature: "Call Routing", basic: "Simple", standard: "Intelligent", premium: "AI-powered" },
        { feature: "Analytics", basic: "Basic", standard: "Advanced", premium: "Real-time" },
        { feature: "Integration", basic: "Limited", standard: "CRM ready", premium: "Full" },
        { feature: "Support", basic: "Email", standard: "24/7 Phone", premium: "24/7 + Dedicated" },
        { feature: "Cost per Line", basic: "Premium", standard: "Standard", premium: "Economy" }
      ]}
      securityCompliance={[
        "Call Encryption",
        "Data Encryption (AES-256)",
        "HIPAA Compliance for Healthcare",
        "PCI DSS for Payment Calls",
        "GDPR Data Protection",
        "Secure Call Recording",
        "Authentication Standards",
        "Regular Security Audits",
        "Incident Response Plan",
        "Disaster Recovery"
      ]}
    />
  );
}
