"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Truck, MapPin, Users, BarChart3, Clock, Zap } from "lucide-react";

export default function GasDelivery() {
  return (
    <ProductDetailTemplate
      productName="Gas Delivery Software"
      productSubtitle="Delivery Route Management"
      description="Complete gas delivery and distribution management with route optimization, delivery tracking, and customer management."
      icon={Truck}
      overviewTitle="Optimize Gas Distribution"
      overviewText="Manage your gas delivery operations with route optimization, real-time tracking, customer management, and comprehensive reporting."
      highlights={[
        "Route optimization",
        "Delivery tracking",
        "Customer management",
        "Billing system",
      ]}
      features={[
        {
          icon: MapPin,
          title: "Route Optimization",
          description: "Optimize delivery routes for efficiency",
        },
        {
          icon: Clock,
          title: "Real-time Tracking",
          description: "Track delivery vehicles in real-time",
        },
        {
          icon: Users,
          title: "Customer Management",
          description: "Customer profiles and delivery history",
        },
        {
          icon: Zap,
          title: "Delivery Confirmation",
          description: "Digital delivery confirmation",
        },
        {
          icon: BarChart3,
          title: "Analytics",
          description: "Delivery analytics and reporting",
        },
        {
          icon: Truck,
          title: "Fleet Management",
          description: "Manage delivery fleet and drivers",
        },
      ]}
      useCases={[
        {
          title: "LPG Distribution",
          description: "Manage LPG gas distribution",
        },
        {
          title: "Industrial Gas",
          description: "Industrial gas delivery operations",
        },
        {
          title: "Bulk Deliveries",
          description: "Large bulk order management",
        },
        {
          title: "Residential Delivery",
          description: "Residential customer delivery",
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
            "Up to 50 vehicles",
            "Advanced routing",
            "24/7 support",
            "Customer portal",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited vehicles",
            "Custom features",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Optimize Your Gas Delivery?"
      ctaText="Schedule a demo and see how route optimization improves efficiency"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS with mobile apps" },
        { label: "GPS Accuracy", value: "5-10 meters real-time" },
        { label: "Route Optimization", value: "AI-powered algorithms" },
        { label: "Concurrent Users", value: "500+ drivers per instance" },
        { label: "API Rate Limit", value: "5,000 requests/hour" },
        { label: "Data Retention", value: "7 years with analytics" },
      ]}
      integrations={[
        { name: "Google Maps", description: "Advanced route optimization" },
        {
          name: "GPS Devices",
          description: "All major GPS tracker integration",
        },
        {
          name: "Accounting Software",
          description: "Tally and SAP integration",
        },
        {
          name: "Payment Gateways",
          description: "Online collection integration",
        },
        { name: "SMS Gateway", description: "Customer delivery notifications" },
        { name: "CRM Systems", description: "Customer data synchronization" },
      ]}
      roiBenefits={[
        {
          metric: "Delivery Efficiency",
          improvement: "35% increase",
          description: "AI-powered route optimization reduces travel time",
        },
        {
          metric: "Fuel Cost Reduction",
          improvement: "25% savings",
          description: "Optimized routes and driver behavior monitoring",
        },
        {
          metric: "Delivery Time",
          improvement: "30% faster",
          description: "Smart route sequencing improves customer satisfaction",
        },
        {
          metric: "Customer Satisfaction",
          improvement: "4.7/5 rating",
          description: "Real-time tracking and accurate delivery windows",
        },
      ]}
      comparisonData={[
        {
          feature: "Real-time Tracking",
          basic: "✓",
          standard: "✓",
          premium: "✓",
        },
        {
          feature: "Fleet Size",
          basic: "10",
          standard: "50",
          premium: "Unlimited",
        },
        {
          feature: "Route Optimization",
          basic: "Manual",
          standard: "Automated",
          premium: "AI-powered",
        },
        { feature: "Customer Portal", basic: "✗", standard: "✓", premium: "✓" },
        {
          feature: "Mobile App",
          basic: "Basic",
          standard: "Advanced",
          premium: "Premium",
        },
        {
          feature: "Analytics",
          basic: "Basic",
          standard: "Advanced",
          premium: "Predictive",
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
        "GPS Data Privacy Compliance",
        "GDPR Compliant Tracking",
        "AES-256 Encryption",
        "Driver Privacy Protection",
        "Customer Data Encryption",
        "Regular Security Audits",
        "Role-based Access Control",
        "Automated Backup Systems",
        "Disaster Recovery Planning",
      ]}
    />
  );
}
