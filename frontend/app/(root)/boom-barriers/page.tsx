"use client"
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Shield, Zap, Clock, Users, AlertCircle, BarChart3 } from "lucide-react";

export default function BoomBarriers() {
  return (
    <ProductDetailTemplate
      productName="Boom Barriers"
      productSubtitle="Gate Access Control System"
      description="Automated boom barrier systems for gate access control and vehicle entry management."
      icon={Shield}
      overviewTitle="Automated Gate Control"
      overviewText="Control vehicle access with automated boom barriers featuring remote control and integration with parking systems."
      highlights={["Automated control", "Quick operation", "Integration ready", "Weather resistant"]}
      features={[
        { icon: Zap, title: "Fast Operation", description: "Quick raise and lower operation" },
        { icon: Shield, title: "Security", description: "Secure access control" },
        { icon: Clock, title: "Automation", description: "Automatic operation with sensors" },
        { icon: Users, title: "Integration", description: "Integrate with parking systems" },
        { icon: AlertCircle, title: "Safety", description: "Safety features and alerts" },
        { icon: BarChart3, title: "Monitoring", description: "Monitor barrier status" }
      ]}
      useCases={[
        { title: "Parking Lots", description: "Control vehicle entry/exit" },
        { title: "Gated Communities", description: "Community entrance control" },
        { title: "Office Parking", description: "Office building parking" },
        { title: "Industrial Gate", description: "Industrial facility gates" }
      ]}
      pricingPlans={[
        { name: "Standard", price: "₹60,000", features: ["Single barrier", "Manual control", "Installation"] },
        { name: "Automatic", price: "₹1,00,000", features: ["Single barrier", "Auto control", "Integration ready"], highlight: true },
        { name: "Dual", price: "₹1,80,000", features: ["Double barrier", "Full automation", "24/7 support"] }
      ]}
      ctaHeading="Install Boom Barriers?"
      ctaText="Automate your gate access with professional boom barrier systems"
      technicalSpecs={[
        { label: "Operating Speed", value: "3-5 seconds arm raise/lower" },
        { label: "Motor Power", value: "1-2 kW electric motor" },
        { label: "Duty Cycle", value: "100% continuous operation" },
        { label: "Arm Length", value: "Standard: 3-6 meters" },
        { label: "Operating Temperature", value: "-10°C to +50°C" },
        { label: "Weight Capacity", value: "Up to 150kg" }
      ]}
      integrations={[
        { name: "Parking Management Systems", description: "Direct integration with parking software" },
        { name: "RFID Card Systems", description: "RFID card reader support" },
        { name: "Number Plate Recognition", description: "ANPR integration for automatic opening" },
        { name: "Access Control", description: "Electric lock and access control" },
        { name: "Emergency Systems", description: "Backup power and emergency controls" },
        { name: "Mobile Apps", description: "Remote operation via mobile application" }
      ]}
      roiBenefits={[
        {
          metric: "Labor Cost",
          improvement: "100% elimination",
          description: "Eliminate manual gate operators"
        },
        {
          metric: "Throughput",
          improvement: "50% increase",
          description: "Faster vehicle passage improves efficiency"
        },
        {
          metric: "Security",
          improvement: "99% improvement",
          description: "Automated access prevents unauthorized entry"
        },
        {
          metric: "Operational Cost",
          improvement: "30% reduction",
          description: "Automated operation reduces maintenance"
        }
      ]}
      comparisonData={[
        { feature: "Operating Speed", basic: "5 seconds", standard: "3-4 seconds", premium: "2-3 seconds" },
        { feature: "Installation", basic: "Single", standard: "Single", premium: "Dual lanes" },
        { feature: "Smart Features", basic: "Manual", standard: "Semi-auto", premium: "Full auto" },
        { feature: "Backup Power", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "Remote Control", basic: "✗", standard: "Wired", premium: "Wireless" },
        { feature: "Integration", basic: "None", standard: "Basic", premium: "Advanced" },
        { feature: "Warranty", basic: "1 year", standard: "2 years", premium: "3 years" },
        { feature: "Support", basic: "Email", standard: "Phone", premium: "24/7 Dedicated" }
      ]}
      securityCompliance={[
        "ISO 9001 Quality Management",
        "CE Marking (European Standards)",
        "Safety Standards Compliance",
        "Electrical Safety (IEC 61010)",
        "Motor Over-load Protection",
        "Emergency Stop Functionality",
        "Regular Maintenance Schedule",
        "Certified Installation",
        "Safety Training for Operators",
        "Insurance Compliant"
      ]}
    />
  );
}
