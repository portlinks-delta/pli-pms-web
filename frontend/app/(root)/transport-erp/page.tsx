"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  Truck,
  BarChart3,
  Users,
  MapPin,
  DollarSign,
  Clock,
  Database,
  Zap,
  Shield,
  CheckCircle,
} from "lucide-react";

export default function TransportERP() {
  return (
    <ProductDetailTemplate
      productName="Transport ERP"
      productSubtitle="Fleet Management Solution"
      description="Complete fleet and logistics management with integrated accounting capabilities for transport operations."
      icon={Truck}
      overviewTitle="Comprehensive Fleet Management"
      overviewText="Manage your entire transport fleet with our integrated ERP solution featuring fleet tracking, driver management, fuel optimization, and optional accounting integration."
      highlights={[
        "Fleet tracking",
        "Driver management",
        "Route optimization",
        "Fuel monitoring",
      ]}
      features={[
        {
          icon: MapPin,
          title: "GPS Tracking",
          description: "Real-time vehicle and driver location tracking",
        },
        {
          icon: Clock,
          title: "Schedule Management",
          description: "Optimize routes and delivery schedules",
        },
        {
          icon: DollarSign,
          title: "Accounting Integration",
          description: "Optional integrated accounting module",
        },
        {
          icon: Truck,
          title: "Maintenance Tracking",
          description: "Vehicle maintenance scheduling and records",
        },
        {
          icon: Users,
          title: "Driver Management",
          description: "Driver performance and compliance tracking",
        },
        {
          icon: BarChart3,
          title: "Analytics",
          description: "Comprehensive fleet analytics and reporting",
        },
      ]}
      useCases={[
        {
          title: "Fleet Operations",
          description: "Manage large fleet operations with efficiency",
        },
        {
          title: "Fuel Management",
          description: "Monitor and optimize fuel consumption",
        },
        {
          title: "Maintenance Planning",
          description: "Schedule and track vehicle maintenance",
        },
        {
          title: "Financial Management",
          description: "Integrated accounting with transport operations",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹50,000",
          features: ["Up to 10 vehicles", "Basic tracking", "Email support"],
        },
        {
          name: "Professional",
          price: "₹1,00,000",
          features: [
            "Up to 100 vehicles",
            "Advanced analytics",
            "24/7 support",
            "Accounting module",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited vehicles",
            "Custom workflows",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Optimize Your Fleet Operations?"
      ctaText="Schedule a demo and see how our Transport ERP improves efficiency and reduces costs"
      technicalSpecs={[
        { label: "Server Architecture", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with 99.99% uptime" },
        { label: "API Rate Limit", value: "10,000 requests/hour" },
        { label: "Response Time", value: "<200ms average" },
        { label: "Max Vehicles", value: "Unlimited" },
        { label: "Data Retention", value: "5 years with archive" },
      ]}
      integrations={[
        { name: "Tally ERP 9", description: "Seamless accounting data sync" },
        {
          name: "GPS Devices",
          description: "Support for all major GPS tracker brands",
        },
        { name: "Bank APIs", description: "Direct bank statement integration" },
        { name: "SMS Gateway", description: "Real-time driver notifications" },
        { name: "Google Maps", description: "Advanced route optimization" },
        {
          name: "Fuel Card APIs",
          description: "Automatic fuel expense tracking",
        },
      ]}
      roiBenefits={[
        {
          metric: "Fuel Cost Reduction",
          improvement: "18-25%",
          description:
            "Optimize routes and monitor consumption patterns with real-time analytics",
        },
        {
          metric: "Maintenance Cost Reduction",
          improvement: "30-35%",
          description:
            "Predictive maintenance scheduling reduces emergency breakdowns",
        },
        {
          metric: "Operational Efficiency",
          improvement: "40%",
          description:
            "Automated processes and real-time tracking eliminate manual work",
        },
        {
          metric: "Driver Safety",
          improvement: "45% fewer incidents",
          description:
            "Behavior monitoring and real-time alerts improve driver safety",
        },
      ]}
      comparisonData={[
        {
          feature: "Real-time GPS Tracking",
          basic: "✓",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Unlimited Vehicles",
          basic: "10",
          standard: "100",
          premium: "✓",
        },
        {
          feature: "Route Optimization",
          basic: "Manual",
          standard: "Automated",
          premium: "AI-powered",
        },
        {
          feature: "Accounting Module",
          basic: "✗",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Mobile App",
          basic: "Basic",
          standard: "Advanced",
          premium: "Premium",
        },
        {
          feature: "Custom Reports",
          basic: "Pre-built",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "API Access",
          basic: "✗",
          standard: "Limited",
          premium: "Unlimited",
        },
        {
          feature: "Phone Support",
          basic: "✗",
          standard: "24/7",
          premium: "24/7 + Dedicated",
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
        "Automated Security Patch Management",
      ]}
    />
  );
}
