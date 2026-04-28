"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Truck, BarChart3, Zap, Shield, FileText, Users } from "lucide-react";

export default function WeighbridgeSolutions() {
  return (
    <ProductDetailTemplate
      productName="Weighbridge Solutions"
      productSubtitle="Weight Management System"
      description="Complete weighbridge management with manual and automated unmanned systems for accurate weight monitoring and documentation."
      icon={Truck}
      overviewTitle="Comprehensive Weight Management"
      overviewText="Manage all weighbridge operations with both manual operator systems and fully automated unmanned weighbridges for accurate, real-time weight tracking."
      highlights={[
        "Automated systems",
        "Operator terminals",
        "Real-time monitoring",
        "Digital documentation",
      ]}
      features={[
        {
          icon: Zap,
          title: "Automated Weighing",
          description: "Automated weight measurement and recording",
        },
        {
          icon: FileText,
          title: "Digital Tickets",
          description: "Digital weight tickets and documentation",
        },
        {
          icon: BarChart3,
          title: "Analytics",
          description: "Weight analysis and reporting",
        },
        {
          icon: Shield,
          title: "Data Integrity",
          description: "Tamper-proof weight records",
        },
        {
          icon: Users,
          title: "Multi-Operator Support",
          description: "Support for multiple weighbridge operators",
        },
        {
          icon: Truck,
          title: "Vehicle Tracking",
          description: "Integration with vehicle tracking systems",
        },
      ]}
      useCases={[
        {
          title: "Port Weighbridge Operations",
          description: "Manage port-based weighbridge operations",
        },
        {
          title: "Industrial Weighing",
          description: "Industrial material weighing and tracking",
        },
        {
          title: "Toll Collection",
          description: "Weight-based toll collection systems",
        },
        {
          title: "Quality Control",
          description: "Weight verification for quality assurance",
        },
      ]}
      pricingPlans={[
        {
          name: "Manual System",
          price: "₹60,000",
          features: [
            "Single operator terminal",
            "Basic reporting",
            "Email support",
          ],
        },
        {
          name: "Unmanned System",
          price: "₹1,50,000",
          features: [
            "Automated weighing",
            "Advanced analytics",
            "24/7 monitoring",
            "Multiple lanes",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Multiple locations",
            "Full automation",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Modernize Your Weighbridge Operations?"
      ctaText="Schedule a demo and see how automation improves accuracy and efficiency"
      technicalSpecs={[
        { label: "Accuracy", value: "±50kg (certified)" },
        { label: "Max Weight Capacity", value: "100 tonnes" },
        { label: "Processing Speed", value: "10 vehicles/minute" },
        { label: "Data Retention", value: "10 years archive" },
        { label: "System Uptime", value: "99.99% SLA" },
        { label: "Response Time", value: "<5 seconds per vehicle" },
      ]}
      integrations={[
        {
          name: "Weighbridge Hardware",
          description: "All major weighbridge equipment brands",
        },
        {
          name: "Vehicle Tracking",
          description: "GPS and fleet tracking integration",
        },
        { name: "Payment Systems", description: "Toll collection integration" },
        { name: "Database Systems", description: "Accounting and ERP systems" },
        {
          name: "Report Platforms",
          description: "Business intelligence tools",
        },
        { name: "Mobile Access", description: "Real-time mobile monitoring" },
      ]}
      roiBenefits={[
        {
          metric: "Weighing Accuracy",
          improvement: "99.99%",
          description: "Automated systems eliminate operator errors",
        },
        {
          metric: "Operational Cost",
          improvement: "50% reduction",
          description: "Unmanned operation reduces operator requirements",
        },
        {
          metric: "Processing Time",
          improvement: "80% faster",
          description: "Automated systems process 10 vehicles/minute",
        },
        {
          metric: "Data Integrity",
          improvement: "100%",
          description: "Digital records are tamper-proof",
        },
      ]}
      comparisonData={[
        {
          feature: "Operation Mode",
          basic: "Manual",
          standard: "Automated",
          premium: "Full Auto",
        },
        {
          feature: "Weighing Speed",
          basic: "5 min/vehicle",
          standard: "2 min/vehicle",
          premium: "<30 seconds",
        },
        {
          feature: "Accuracy Certification",
          basic: "NIST",
          standard: "NIST",
          premium: "NIST",
        },
        {
          feature: "Data Logging",
          basic: "Manual",
          standard: "Auto",
          premium: "Real-time",
        },
        {
          feature: "Reporting",
          basic: "Daily",
          standard: "Real-time",
          premium: "Real-time",
        },
        {
          feature: "Multi-lane Support",
          basic: "1",
          standard: "1",
          premium: "Multiple",
        },
        {
          feature: "Vehicle Tracking",
          basic: "Manual",
          standard: "Auto",
          premium: "Real-time",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Onsite",
        },
      ]}
      securityCompliance={[
        "NIST Weight Certification",
        "ISO 27001 Information Security",
        "GDPR Data Protection",
        "AES-256 Encryption",
        "Tamper-Proof Digital Records",
        "Regular Calibration Certification",
        "Audit Trail Logging",
        "Data Backup Systems",
        "Disaster Recovery Planning",
        "Incident Response Procedures",
      ]}
    />
  );
}
