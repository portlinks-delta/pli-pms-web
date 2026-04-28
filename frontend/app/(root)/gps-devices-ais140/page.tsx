"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { MapPin, Shield, Zap, BarChart3, Clock, Users, Signal, AlertCircle } from "lucide-react";

export default function GPSDevicesAIS140() {
  return (
    <ProductDetailTemplate
      productName="GPS Devices - AIS140"
      productSubtitle="AIS140 Certified Tracking"
      description="AIS140-compliant GPS tracking devices for commercial vehicles meeting Indian government standards."
      icon={MapPin}
      overviewTitle="AIS140 Compliant Tracking"
      overviewText="Install AIS140-certified GPS devices on your commercial vehicles meeting all government requirements and standards."
      highlights={["AIS140 certified", "Government compliant", "Real-time tracking", "Emergency button"]}
      features={[
        { icon: MapPin, title: "AIS140 Compliance", description: "Fully AIS140 certified devices" },
        { icon: Shield, title: "Government Standard", description: "Meets government standards" },
        { icon: Zap, title: "Emergency Button", description: "SOS button for emergencies" },
        { icon: Clock, title: "Real-time Tracking", description: "Continuous GPS tracking" },
        { icon: Users, title: "Integration", description: "Works with tracking platform" },
        { icon: BarChart3, title: "Analytics", description: "Comprehensive analytics" }
      ]}
      useCases={[
        { title: "Taxi Services", description: "AIS140 for taxi and cab services" },
        { title: "Commercial Vehicles", description: "Track commercial transport vehicles" },
        { title: "School Buses", description: "Safety for school bus tracking" },
        { title: "Fleet Compliance", description: "Meet fleet compliance requirements" }
      ]}
      pricingPlans={[
        { name: "Single Device", price: "₹12000", features: ["One AIS140 device", "1 year subscription", "Installation"] },
        { name: "10 Pack", price: "₹1,10,000", features: ["10 devices", "1 year subscription", "Volume discount"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Custom quantity", "Multi-year subscription", "Support"] }
      ]}
      ctaHeading="Install AIS140 Devices?"
      ctaText="Get compliant GPS tracking for your commercial vehicles"
      technicalSpecs={[
        { label: "GPS Accuracy", value: "±5 meters (WAAS enabled)" },
        { label: "Tracking Interval", value: "Every 5-30 seconds (configurable)" },
        { label: "Connectivity", value: "4G LTE + 2G Fallback" },
        { label: "Battery Backup", value: "8 hours on internal battery" },
        { label: "Operating Temp", value: "-10°C to +60°C" },
        { label: "SIM Card", value: "Multi-carrier support with auto-switching" }
      ]}
      integrations={[
        { name: "TransportERP Platform", description: "Seamless integration with our fleet management system" },
        { name: "Mobile Apps", description: "iOS and Android apps for real-time monitoring" },
        { name: "Web Dashboard", description: "Live tracking and reporting dashboard" },
        { name: "SMS Alerts", description: "Real-time alerts via SMS" },
        { name: "API Access", description: "REST API for custom integrations" },
        { name: "Google Maps", description: "Integration with Google Maps for route visualization" }
      ]}
      roiBenefits={[
        {
          metric: "Compliance Achievement",
          improvement: "100%",
          description: "Meet all AIS140 government requirements for commercial vehicles"
        },
        {
          metric: "Response Time",
          improvement: "60% faster",
          description: "Quick emergency response with SOS button integration"
        },
        {
          metric: "Fleet Security",
          improvement: "95% theft reduction",
          description: "Real-time tracking prevents vehicle theft and unauthorized usage"
        },
        {
          metric: "Operational Visibility",
          improvement: "Complete coverage",
          description: "24/7 live tracking and historical data analysis"
        }
      ]}
      comparisonData={[
        { feature: "AIS140 Certified", basic: "✓", standard: "✓", premium: "✓" },
        { feature: "GPS Accuracy", basic: "±10m", standard: "±5m", premium: "±3m" },
        { feature: "Update Frequency", basic: "30 seconds", standard: "10 seconds", premium: "5 seconds" },
        { feature: "Emergency SOS", basic: "Basic", standard: "Advanced", premium: "Multi-button" },
        { feature: "Backup Battery", basic: "2 hours", standard: "8 hours", premium: "24 hours" },
        { feature: "Warranty", basic: "1 year", standard: "2 years", premium: "3 years" },
        { feature: "Tech Support", basic: "Email", standard: "Phone + Email", premium: "24/7 Dedicated" },
        { feature: "Fleet Size", basic: "Up to 50", standard: "Up to 500", premium: "Unlimited" }
      ]}
      securityCompliance={[
        "AIS140 Type Approved (Mandatory)",
        "ISO 9001:2015 Manufacturing Standard",
        "RoHS Compliance",
        "CE Marking (EMC & Safety)",
        "Data Encryption (AES-256)",
        "Secure Authentication (HTTPS)",
        "Regular Security Updates",
        "Anti-Tampering Design",
        "Certified by SIAM",
        "Compliant with Indian Motor Vehicle Act"
      ]}
    />
  );
}
