"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, BarChart3, Shield, Users, Clock, MapPin } from "lucide-react";

export default function ParkingManagement() {
  return (
    <ProductDetailTemplate
      productName="Parking Management System"
      productSubtitle="Automated Parking Solution"
      description="Complete automated parking facility management with access control, payment processing, and analytics."
      icon={MapPin}
      overviewTitle="Intelligent Parking Control"
      overviewText="Manage parking facilities with automated entry/exit systems, real-time space tracking, and integrated payment solutions."
      highlights={[
        "Automated gates",
        "Real-time tracking",
        "Mobile app",
        "Payment integration",
      ]}
      features={[
        {
          icon: Zap,
          title: "Automated Gates",
          description: "Automated entry and exit gate control",
        },
        {
          icon: Clock,
          title: "Real-time Availability",
          description: "Live parking space availability tracking",
        },
        {
          icon: Users,
          title: "Permit Management",
          description: "Monthly and annual permit management",
        },
        {
          icon: BarChart3,
          title: "Revenue Analytics",
          description: "Detailed revenue and occupancy reports",
        },
        {
          icon: Shield,
          title: "Security",
          description: "CCTV integration and security alerts",
        },
        {
          icon: Zap,
          title: "Mobile App",
          description: "Mobile app for reservations and payments",
        },
      ]}
      useCases={[
        {
          title: "Commercial Parking",
          description: "Multi-level commercial parking facilities",
        },
        {
          title: "Hospital Parking",
          description: "Hospital and healthcare facility parking",
        },
        {
          title: "Mall Parking",
          description: "Shopping mall parking management",
        },
        {
          title: "Residential Parking",
          description: "Society and residential complex parking",
        },
      ]}
      pricingPlans={[
        {
          name: "Basic",
          price: "₹50,000",
          features: ["Up to 100 spaces", "Basic reporting", "Email support"],
        },
        {
          name: "Professional",
          price: "₹1,00,000",
          features: [
            "Up to 500 spaces",
            "Advanced analytics",
            "24/7 support",
            "Mobile app",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: ["Unlimited spaces", "Multi-location", "Dedicated support"],
        },
      ]}
      ctaHeading="Optimize Your Parking Operations?"
      ctaText="Schedule a demo and discover how automation improves efficiency and revenue"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Parking Spaces", value: "Unlimited capacity" },
        { label: "Real-time Updates", value: "<500ms sync" },
        { label: "Concurrent Users", value: "1,000+ simultaneous" },
        { label: "Mobile App", value: "iOS & Android native" },
        { label: "System Uptime", value: "99.99% SLA" },
      ]}
      integrations={[
        {
          name: "Payment Gateways",
          description: "Razorpay, Paytm, PayPal support",
        },
        {
          name: "Gate Control Systems",
          description: "ANPR and RFID integration",
        },
        { name: "CCTV Systems", description: "Video surveillance integration" },
        {
          name: "Number Plate Recognition",
          description: "Automated vehicle identification",
        },
        {
          name: "SMS/Email Services",
          description: "Transactional notifications",
        },
        {
          name: "Analytics Platforms",
          description: "Business intelligence tools",
        },
      ]}
      roiBenefits={[
        {
          metric: "Revenue Increase",
          improvement: "20% higher",
          description:
            "Better occupancy tracking and dynamic pricing optimization",
        },
        {
          metric: "Operational Cost",
          improvement: "35% reduction",
          description:
            "Automated gates and monitoring reduce manual staff requirements",
        },
        {
          metric: "Space Utilization",
          improvement: "25% improvement",
          description:
            "Real-time guidance system directs customers to available spaces",
        },
        {
          metric: "Customer Satisfaction",
          improvement: "4.7/5 stars",
          description:
            "Quick entry/exit and transparent billing improve experience",
        },
      ]}
      comparisonData={[
        {
          feature: "Parking Spaces",
          basic: "100",
          standard: "500",
          premium: "Unlimited",
        },
        { feature: "Automated Gates", basic: "✗", standard: "✓", premium: "✓" },
        {
          feature: "Real-time Tracking",
          basic: "Hourly",
          standard: "Real-time",
          premium: "Real-time",
        },
        {
          feature: "Mobile App",
          basic: "View-only",
          standard: "Bookings",
          premium: "Full control",
        },
        {
          feature: "Payment Processing",
          basic: "Manual",
          standard: "Auto",
          premium: "Multi-gateway",
        },
        {
          feature: "Security Features",
          basic: "Basic",
          standard: "CCTV",
          premium: "CCTV + ANPR",
        },
        { feature: "Multi-location", basic: "✗", standard: "✗", premium: "✓" },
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
        "PCI DSS for Payments",
        "AES-256 Encryption",
        "Vehicle Data Privacy",
        "CCTV Data Protection",
        "Regular Security Audits",
        "Access Control Logging",
        "Automated Backup",
        "Incident Response Plan",
      ]}
    />
  );
}
