"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Shield, Clock, BarChart3, Users, AlertCircle } from "lucide-react";

export default function UPSSolutions() {
  return (
    <ProductDetailTemplate
      productName="UPS Solutions"
      productSubtitle="Uninterruptible Power Supply"
      description="Backup power solutions and UPS systems to keep your equipment running during power outages."
      icon={Zap}
      overviewTitle="Continuous Power Supply"
      overviewText="Protect your equipment with reliable UPS systems providing backup power during outages and voltage fluctuations."
      highlights={["Backup power", "Automatic switching", "Battery backup", "Monitoring"]}
      features={[
        { icon: Zap, title: "Backup Power", description: "Instant backup power on outage" },
        { icon: Shield, title: "Surge Protection", description: "Protect against power surges" },
        { icon: Clock, title: "Long Runtime", description: "Extended battery runtime" },
        { icon: BarChart3, title: "Monitoring", description: "Real-time monitoring display" },
        { icon: AlertCircle, title: "Alerts", description: "Battery status alerts" },
        { icon: Users, title: "Easy Setup", description: "Simple installation and setup" }
      ]}
      useCases={[
        { title: "Server Room", description: "Protect servers and networking equipment" },
        { title: "Data Center", description: "Data center backup power" },
        { title: "Office Network", description: "Office critical systems" },
        { title: "Home Office", description: "Home office equipment protection" }
      ]}
      pricingPlans={[
        { name: "Small", price: "₹15,000", features: ["500VA capacity", "20 min backup", "Home use"] },
        { name: "Medium", price: "₹35,000", features: ["1KVA capacity", "1 hour backup", "Small office"], highlight: true },
        { name: "Large", price: "₹80,000", features: ["3KVA capacity", "2+ hour backup", "Enterprise"] }
      ]}
      ctaHeading="Protect Your Equipment?"
      ctaText="Install UPS backup power for continuous operations"
      technicalSpecs={[
        { label: "Capacity Range", value: "500VA to 10KVA available" },
        { label: "Backup Runtime", value: "20 minutes to 4+ hours" },
        { label: "Battery Type", value: "Lead-acid or Lithium-ion options" },
        { label: "Efficiency", value: "90-95% energy conversion" },
        { label: "Operating Temperature", value: "0°C to +40°C optimal" },
        { label: "Noise Level", value: "Less than 60dB" }
      ]}
      integrations={[
        { name: "Server Management", description: "Integration with server management systems" },
        { name: "Monitoring Software", description: "Real-time UPS monitoring software" },
        { name: "SNMP Protocols", description: "Network monitoring and alerts" },
        { name: "Email Alerts", description: "Automatic email notifications" },
        { name: "Remote Shutdown", description: "Graceful system shutdown on low battery" },
        { name: "Generator Integration", description: "Auto-switchover to backup generator" }
      ]}
      roiBenefits={[
        {
          metric: "Data Protection",
          improvement: "100%",
          description: "Prevent data loss from unexpected power failure"
        },
        {
          metric: "System Uptime",
          improvement: "99.9%",
          description: "Ensures continuous operation during outages"
        },
        {
          metric: "Equipment Lifespan",
          improvement: "50% longer",
          description: "Surge protection prevents hardware damage"
        },
        {
          metric: "Recovery Time",
          improvement: "95% faster",
          description: "Graceful shutdown enables quick restart"
        }
      ]}
      comparisonData={[
        { feature: "Capacity", basic: "500VA", standard: "1-2KVA", premium: "3+ KVA" },
        { feature: "Runtime", basic: "20 minutes", standard: "1 hour", premium: "2+ hours" },
        { feature: "Surge Protection", basic: "✓", standard: "✓", premium: "✓" },
        { feature: "Display Type", basic: "LED lights", standard: "LCD display", premium: "Smart app" },
        { feature: "Battery Type", basic: "Lead-acid", standard: "Lead-acid", premium: "Lithium" },
        { feature: "Warranty", basic: "1 year", standard: "2 years", premium: "3 years" },
        { feature: "Support", basic: "Email", standard: "Phone", premium: "24/7 Dedicated" },
        { feature: "Monitoring", basic: "Manual", standard: "Auto alerts", premium: "Remote monitoring" }
      ]}
      securityCompliance={[
        "ISO 9001 Quality Management",
        "UPS Safety Standards (IEC 62040)",
        "CE Marking Compliance",
        "RoHS Compliance",
        "Battery Safety Regulations",
        "Electrical Safety Standards",
        "Energy Efficiency Standards",
        "Environmental Compliance",
        "Regular Maintenance Schedules",
        "Certified Installation Standards"
      ]}
    />
  );
}
