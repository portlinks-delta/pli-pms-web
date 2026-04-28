"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Shield, Users, BarChart3, FileText, Clock } from "lucide-react";

export default function APIIntegration() {
  return (
    <ProductDetailTemplate
      productName="Integration APIs"
      productSubtitle="Seamless System Integration"
      description="RESTful APIs for seamless integration of our solutions with your existing systems and third-party applications."
      icon={Zap}
      overviewTitle="Connect Your Systems"
      overviewText="Use our comprehensive REST APIs to integrate our solutions with your existing systems, CRM, ERP, and other business applications."
      highlights={[
        "REST API",
        "Webhooks",
        "Rate limiting",
        "API documentation",
      ]}
      features={[
        {
          icon: Zap,
          title: "REST APIs",
          description: "Modern RESTful API endpoints",
        },
        {
          icon: Shield,
          title: "API Security",
          description: "OAuth2 and token-based authentication",
        },
        {
          icon: FileText,
          title: "Documentation",
          description: "Comprehensive API documentation",
        },
        {
          icon: Clock,
          title: "Webhooks",
          description: "Real-time event notifications",
        },
        {
          icon: Users,
          title: "Developer Support",
          description: "Dedicated developer support",
        },
        {
          icon: BarChart3,
          title: "Usage Analytics",
          description: "API usage tracking and analytics",
        },
      ]}
      useCases={[
        {
          title: "System Integration",
          description: "Integrate with existing ERP systems",
        },
        {
          title: "Third-party Apps",
          description: "Connect to third-party applications",
        },
        {
          title: "Custom Applications",
          description: "Build custom applications on our APIs",
        },
        {
          title: "Workflow Automation",
          description: "Automate business workflows",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹30,000",
          features: ["10000 API calls/month", "Basic support", "Email support"],
        },
        {
          name: "Professional",
          price: "₹60,000",
          features: [
            "100000 API calls/month",
            "Advanced features",
            "24/7 support",
            "Webhook support",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited API calls",
            "Custom features",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Integrate Your Systems?"
      ctaText="Schedule a demo and see how our APIs can connect your applications"
      technicalSpecs={[
        { label: "API Type", value: "RESTful JSON API" },
        { label: "Authentication", value: "OAuth 2.0 & API Keys" },
        { label: "Rate Limiting", value: "Tiered from 100 to 10,000 req/min" },
        { label: "Latency", value: "<100ms p95" },
        { label: "Uptime SLA", value: "99.99%" },
        { label: "Webhook Support", value: "Real-time event delivery" },
      ]}
      integrations={[
        { name: "Zapier", description: "Connect to 8000+ apps without code" },
        {
          name: "Make (formerly Integromat)",
          description: "Advanced workflow automation",
        },
        { name: "Postman", description: "API testing and documentation" },
        { name: "webhooks.io", description: "Webhook delivery and management" },
        {
          name: "Custom Applications",
          description: "Direct API integration for custom apps",
        },
        { name: "Mobile SDKs", description: "Native iOS and Android SDKs" },
      ]}
      roiBenefits={[
        {
          metric: "Development Time",
          improvement: "60% faster",
          description: "Pre-built API endpoints eliminate custom development",
        },
        {
          metric: "Integration Cost",
          improvement: "70% reduction",
          description: "No-code integration with Zapier and Make",
        },
        {
          metric: "System Downtime",
          improvement: "99.99% uptime",
          description:
            "Reliable API infrastructure ensures continuous operations",
        },
        {
          metric: "Data Synchronization",
          improvement: "Real-time sync",
          description: "Instant data flow between systems",
        },
      ]}
      comparisonData={[
        {
          feature: "API Endpoints",
          basic: "10",
          standard: "50",
          premium: "100+",
        },
        {
          feature: "Rate Limit",
          basic: "100 req/min",
          standard: "1,000 req/min",
          premium: "10,000 req/min",
        },
        { feature: "Webhook Support", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "Custom Domains", basic: "✗", standard: "✗", premium: "✓" },
        {
          feature: "API Analytics",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        {
          feature: "Version Control",
          basic: "Current only",
          standard: "Current + 1 older",
          premium: "All versions",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "Email",
          premium: "24/7 Phone",
        },
        {
          feature: "SLA Guarantee",
          basic: "99.5%",
          standard: "99.95%",
          premium: "99.99%",
        },
      ]}
      securityCompliance={[
        "OAuth 2.0 Standard Implementation",
        "HTTPS/TLS 1.3 Encryption",
        "API Key Management & Rotation",
        "Rate Limiting & DDoS Protection",
        "CORS Configuration & Security",
        "Regular Security Audits",
        "API Versioning & Deprecation Policy",
        "Comprehensive Audit Logs",
        "Data Encryption at Rest & Transit",
        "SOC 2 Type II Compliance",
      ]}
    />
  );
}
