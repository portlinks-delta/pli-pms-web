"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Users, BarChart3, Shield, Clock, Cpu } from "lucide-react";

export default function CPUDesktop() {
  return (
    <ProductDetailTemplate
      productName="CPU / Desktop"
      productSubtitle="Desktop Computing Solutions"
      description="High-performance desktop computers for office, design, and server applications."
      icon={Cpu}
      overviewTitle="Professional Desktop Computers"
      overviewText="Deploy reliable desktop computers for office work, design, and professional applications with warranty and support."
      highlights={["High performance", "Enterprise grade", "Warranty included", "Technical support"]}
      features={[
        { icon: Zap, title: "Performance", description: "High-speed processors" },
        { icon: Users, title: "Productivity", description: "Multi-tasking capability" },
        { icon: BarChart3, title: "Reliability", description: "Enterprise-grade reliability" },
        { icon: Shield, title: "Security", description: "Built-in security features" },
        { icon: Clock, title: "Warranty", description: "3-5 year warranty" },
        { icon: Cpu, title: "Support", description: "Technical support included" }
      ]}
      useCases={[
        { title: "Office Computers", description: "Office desktop systems" },
        { title: "Design Workstation", description: "Graphic design workstations" },
        { title: "Development", description: "Development and coding systems" },
        { title: "Call Center", description: "Call center operator systems" }
      ]}
      pricingPlans={[
        { name: "Basic", price: "₹40,000", features: ["i3 processor", "8GB RAM", "256GB SSD"] },
        { name: "Professional", price: "₹70,000", features: ["i5 processor", "16GB RAM", "512GB SSD", "5-year warranty"], highlight: true },
        { name: "Workstation", price: "₹1,20,000", features: ["i7 processor", "32GB RAM", "1TB SSD", "Dedicated support"] }
      ]}
      ctaHeading="Need Office Computers?"
      ctaText="Order professional desktop systems for your organization"
      technicalSpecs={[
        { label: "Processors Available", value: "Intel i3/i5/i7 or AMD equivalent" },
        { label: "RAM Options", value: "8GB to 64GB DDR4/DDR5" },
        { label: "Storage", value: "256GB to 2TB SSD/HDD combinations" },
        { label: "Graphics", value: "Integrated or dedicated GPU options" },
        { label: "Operating System", value: "Windows 10/11 or Linux" },
        { label: "Power Consumption", value: "150W-500W depending on config" }
      ]}
      integrations={[
        { name: "Multiple Monitors", description: "Support for dual or quad monitor setups" },
        { name: "Peripheral Devices", description: "Keyboard, mouse, printer connectivity" },
        { name: "Network Connectivity", description: "Gigabit Ethernet and WiFi options" },
        { name: "USB Expansion", description: "Multiple USB 2.0, 3.0, and 3.1 ports" },
        { name: "Audio Systems", description: "Integrated or dedicated audio options" },
        { name: "VPN & Security Software", description: "Pre-installed security solutions" }
      ]}
      roiBenefits={[
        {
          metric: "Productivity",
          improvement: "30% increase",
          description: "Faster processors reduce software loading time"
        },
        {
          metric: "Downtime",
          improvement: "80% reduction",
          description: "Enterprise warranty and support minimize outages"
        },
        {
          metric: "TCO",
          improvement: "40% savings",
          description: "Longer lifespan and lower maintenance costs"
        },
        {
          metric: "User Satisfaction",
          improvement: "4.8/5 rating",
          description: "Reliable systems improve work satisfaction"
        }
      ]}
      comparisonData={[
        { feature: "Processor", basic: "i3", standard: "i5", premium: "i7+" },
        { feature: "RAM", basic: "8GB", standard: "16GB", premium: "32GB+" },
        { feature: "Storage", basic: "256GB SSD", standard: "512GB SSD", premium: "1TB+ SSD" },
        { feature: "Graphics", basic: "Integrated", standard: "Basic GPU", premium: "Dedicated GPU" },
        { feature: "Warranty", basic: "1 year", standard: "3 years", premium: "5 years" },
        { feature: "Support", basic: "Email", standard: "Phone", premium: "On-site support" },
        { feature: "Customization", basic: "Limited", standard: "Moderate", premium: "Full custom" },
        { feature: "Availability", basic: "Standard", standard: "Priority", premium: "Expedited" }
      ]}
      securityCompliance={[
        "ISO 9001 Quality Management",
        "ISO 27001 Information Security",
        "RoHS Compliance",
        "Energy Star Certified",
        "Windows Genuine License",
        "BIOS Security Features",
        "TPM 2.0 Chip",
        "Anti-theft Features",
        "Data Wiping Services",
        "Certified Recycling Program"
      ]}
    />
  );
}
