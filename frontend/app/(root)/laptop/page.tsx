"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Users, BarChart3, Shield, Clock, Smartphone } from "lucide-react";

export default function Laptop() {
  return (
    <ProductDetailTemplate
      productName="Laptop"
      productSubtitle="Mobile Computing Solutions"
      description="Professional laptops for mobile workforce with excellent battery life and performance."
      icon={Smartphone}
      overviewTitle="Professional Laptops"
      overviewText="Equip your team with lightweight, powerful laptops perfect for mobile work and travel."
      highlights={["Lightweight", "Long battery", "Powerful performance", "Warranty included"]}
      features={[
        { icon: Zap, title: "Performance", description: "Fast processors for productivity" },
        { icon: Clock, title: "Battery Life", description: "8+ hours battery life" },
        { icon: Users, title: "Portability", description: "Lightweight design" },
        { icon: BarChart3, title: "Display", description: "High-quality display screens" },
        { icon: Shield, title: "Security", description: "Biometric security features" },
        { icon: Zap, title: "Connectivity", description: "WiFi 6 and modern connectivity" }
      ]}
      useCases={[
        { title: "Business Users", description: "Business and corporate users" },
        { title: "Field Workers", description: "Field operations and mobile work" },
        { title: "Students", description: "Educational institutions" },
        { title: "Developers", description: "Software development" }
      ]}
      pricingPlans={[
        { name: "Standard", price: "₹50,000", features: ["i5 processor", "8GB RAM", "256GB SSD"] },
        { name: "Professional", price: "₹85,000", features: ["i7 processor", "16GB RAM", "512GB SSD", "5-year warranty"], highlight: true },
        { name: "Premium", price: "₹1,50,000", features: ["Latest processor", "32GB RAM", "1TB SSD", "Premium support"] }
      ]}
      ctaHeading="Equip Your Team?"
      ctaText="Order professional laptops for your mobile workforce"
      technicalSpecs={[
        { label: "Processors", value: "Intel i5/i7/i9 or AMD Ryzen options" },
        { label: "RAM", value: "8GB to 32GB DDR4/DDR5" },
        { label: "Storage", value: "256GB to 1TB NVMe SSD" },
        { label: "Display", value: "13-17 inch, FHD to 4K options" },
        { label: "Battery Life", value: "8-16 hours typical usage" },
        { label: "Weight", value: "1.2-2.5 kg depending on model" }
      ]}
      integrations={[
        { name: "Docking Stations", description: "Multi-monitor and peripheral support" },
        { name: "Cloud Services", description: "OneDrive, Google Drive, AWS integration" },
        { name: "Business Software", description: "MS Office 365 and enterprise software" },
        { name: "VPN & Security", description: "Enterprise VPN and security tools" },
        { name: "Mobile Devices", description: "Seamless Android and iOS connectivity" },
        { name: "Wireless Networks", description: "WiFi 6E and Bluetooth connectivity" }
      ]}
      roiBenefits={[
        {
          metric: "Productivity",
          improvement: "40% increase",
          description: "Powerful processors handle demanding applications"
        },
        {
          metric: "Mobility",
          improvement: "24/7 availability",
          description: "Extended battery life supports full workday"
        },
        {
          metric: "Performance",
          improvement: "25% faster",
          description: "SSD storage and modern CPU accelerate workflows"
        },
        {
          metric: "Reliability",
          improvement: "99% uptime",
          description: "Enterprise-grade quality ensures dependable operation"
        }
      ]}
      comparisonData={[
        { feature: "Processor", basic: "i5", standard: "i7", premium: "i7/i9" },
        { feature: "RAM", basic: "8GB", standard: "16GB", premium: "32GB" },
        { feature: "Storage", basic: "256GB SSD", standard: "512GB SSD", premium: "1TB SSD" },
        { feature: "Display Size", basic: "13-14 inch", standard: "15 inch", premium: "15-17 inch" },
        { feature: "Battery Life", basic: "8 hours", standard: "12 hours", premium: "16+ hours" },
        { feature: "Graphics", basic: "Integrated", standard: "Integrated", premium: "Dedicated GPU" },
        { feature: "Warranty", basic: "1 year", standard: "3 years", premium: "5 years" },
        { feature: "Support", basic: "Email", standard: "Phone", premium: "24/7 On-site" }
      ]}
      securityCompliance={[
        "ISO 9001 Quality Management",
        "ISO 27001 Information Security",
        "RoHS Compliance",
        "Energy Star Certified",
        "Windows Genuine License",
        "TPM 2.0 Security Chip",
        "BIOS-level Encryption",
        "Fingerprint Reader Option",
        "Data Wipe Certification",
        "Certified Recycling Program"
      ]}
    />
  );
}
