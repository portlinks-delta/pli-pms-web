"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Users, BarChart3, Shield, Clock, MessageSquare } from "lucide-react";

export default function DisplayUnits() {
  return (
    <ProductDetailTemplate
      productName="Display Units"
      productSubtitle="Digital Display Solutions"
      description="Professional digital display units for information, advertising, and communication in retail and corporate spaces."
      icon={MessageSquare}
      overviewTitle="Digital Signage Solutions"
      overviewText="Deploy digital display units for advertising, information display, and communication in stores, offices, and public spaces."
      highlights={["Digital signage", "Remote control", "Content scheduling", "Weather resistant"]}
      features={[
        { icon: Zap, title: "High Resolution", description: "High-quality display screens" },
        { icon: Users, title: "Remote Control", description: "Control content remotely" },
        { icon: Clock, title: "Scheduling", description: "Schedule content display" },
        { icon: BarChart3, title: "Analytics", description: "View engagement analytics" },
        { icon: Shield, title: "Durability", description: "Weatherproof design" },
        { icon: MessageSquare, title: "Content", description: "Easy content management" }
      ]}
      useCases={[
        { title: "Retail Advertising", description: "Display product ads in retail stores" },
        { title: "Corporate Communication", description: "Internal communication displays" },
        { title: "Queue Management", description: "Display queue and wait time" },
        { title: "Public Information", description: "Display public information" }
      ]}
      pricingPlans={[
        { name: "32 inch", price: "₹40,000", features: ["32 inch display", "HD resolution", "Wall mount"] },
        { name: "55 inch", price: "₹70,000", features: ["55 inch display", "4K ready", "Smart features"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Custom size", "Professional setup", "Support included"] }
      ]}
      ctaHeading="Install Digital Displays?"
      ctaText="Setup digital signage for your business"
      technicalSpecs={[
        { label: "Screen Sizes", value: "32\" to 86\" options available" },
        { label: "Resolution", value: "Full HD (1080p) to 4K UHD" },
        { label: "Brightness", value: "500-3000 nits depending on model" },
        { label: "Refresh Rate", value: "60Hz standard, 120Hz available" },
        { label: "Power Consumption", value: "80W to 500W depending on size" },
        { label: "Operating Hours", value: "24/7 operation rated" }
      ]}
      integrations={[
        { name: "Content Management System", description: "Remote content scheduling and updates" },
        { name: "Cloud Services", description: "Cloud-based content delivery" },
        { name: "Mobile Apps", description: "Mobile app for quick content changes" },
        { name: "Analytics Platform", description: "Audience analytics and engagement tracking" },
        { name: "Weather Feed", description: "Real-time weather integration" },
        { name: "News Feeds", description: "Live news and social media integration" }
      ]}
      roiBenefits={[
        {
          metric: "Customer Engagement",
          improvement: "300% increase",
          description: "Digital signage attracts more customer attention"
        },
        {
          metric: "Content Updates",
          improvement: "Instant",
          description: "No printing costs, instant content changes"
        },
        {
          metric: "Sales Uplift",
          improvement: "25% average",
          description: "Dynamic displays increase impulse purchases"
        },
        {
          metric: "Operational Cost",
          improvement: "50% savings",
          description: "Eliminate printing and manual display changes"
        }
      ]}
      comparisonData={[
        { feature: "Screen Size", basic: "32-43 inch", standard: "49-55 inch", premium: "65-86 inch" },
        { feature: "Resolution", basic: "1080p", standard: "2K/4K", premium: "4K UHD" },
        { feature: "Brightness", basic: "500 nits", standard: "1500 nits", premium: "3000 nits" },
        { feature: "Operating Hours", basic: "12 hrs/day rated", standard: "16 hrs/day rated", premium: "24/7 rated" },
        { feature: "Warranty", basic: "1 year", standard: "2 years", premium: "3 years" },
        { feature: "Smart Features", basic: "Basic", standard: "Advanced", premium: "Enterprise" },
        { feature: "Support", basic: "Email", standard: "Phone", premium: "24/7 Dedicated" },
        { feature: "Installation", basic: "DIY", standard: "Professional", premium: "Professional" }
      ]}
      securityCompliance={[
        "ISO 9001 Quality Management",
        "CE Marking Standards",
        "RoHS Compliance",
        "Energy Star Certified",
        "Content Security Encryption",
        "Network Security Standards",
        "Data Privacy Compliance",
        "Regular Software Updates",
        "Anti-theft Security",
        "Certified Installation Standards"
      ]}
    />
  );
}
