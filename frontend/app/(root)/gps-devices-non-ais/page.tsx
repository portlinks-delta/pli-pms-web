"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { MapPin, Zap, Shield, BarChart3, Clock, Users } from "lucide-react";

export default function GPSDevicesNonAIS() {
  return (
    <ProductDetailTemplate
      productName="GPS Devices - Non-AIS"
      productSubtitle="Vehicle Tracking Hardware"
      description="Advanced GPS tracking devices for vehicle and asset tracking with real-time location monitoring."
      icon={MapPin}
      overviewTitle="Real-Time Vehicle Tracking"
      overviewText="Track your vehicles and assets in real-time with our GPS devices featuring long battery life and weather resistance."
      highlights={["Real-time tracking", "Long battery life", "Weather resistant", "Easy installation"]}
      features={[
        { icon: MapPin, title: "GPS Tracking", description: "Accurate real-time GPS tracking" },
        { icon: Zap, title: "Battery Life", description: "Long battery life up to 30 days" },
        { icon: Shield, title: "Durability", description: "Weather-resistant design" },
        { icon: Clock, title: "Installation", description: "Easy plug-and-play installation" },
        { icon: Users, title: "Compatibility", description: "Works with our tracking platform" },
        { icon: BarChart3, title: "Analytics", description: "Location and movement analytics" }
      ]}
      useCases={[
        { title: "Fleet Management", description: "Track fleet vehicles" },
        { title: "Asset Tracking", description: "Track valuable assets" },
        { title: "Personal Vehicles", description: "Track personal vehicle location" },
        { title: "Equipment Tracking", description: "Track mobile equipment" }
      ]}
      pricingPlans={[
        { name: "Single Device", price: "₹8000", features: ["One GPS device", "1 year subscription", "Shipping included"] },
        { name: "10 Pack", price: "₹70,000", features: ["10 devices", "1 year subscription", "Bulk discount"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Custom quantity", "Multi-year subscription", "Support included"] }
      ]}
      ctaHeading="Track Your Vehicles?"
      ctaText="Order GPS devices and start tracking your fleet today"
      technicalSpecs={[
        { label: "GPS Accuracy", value: "±10 meters (standard mode)" },
        { label: "Tracking Interval", value: "30 seconds to 5 minutes (configurable)" },
        { label: "Connectivity", value: "4G LTE, 3G, and GPS" },
        { label: "Battery Life", value: "10-30 days (depending on usage)" },
        { label: "Operating Temperature", value: "-20°C to +60°C" },
        { label: "IP Rating", value: "IP65 (water and dust resistant)" }
      ]}
      integrations={[
        { name: "GasDelivery & Logistics Platform", description: "Integration with delivery management system" },
        { name: "Mobile Apps", description: "iOS and Android real-time tracking" },
        { name: "Web Dashboard", description: "Browser-based tracking and reporting" },
        { name: "Geofencing", description: "Automatic geofence alerts and notifications" },
        { name: "Google Maps", description: "Route visualization on Google Maps" },
        { name: "Third-party APIs", description: "REST API for custom integrations" }
      ]}
      roiBenefits={[
        {
          metric: "Operational Efficiency",
          improvement: "35% increase",
          description: "Real-time tracking optimizes route planning"
        },
        {
          metric: "Fuel Cost Reduction",
          improvement: "20% savings",
          description: "Better route planning reduces fuel consumption"
        },
        {
          metric: "Asset Recovery",
          improvement: "85% recovery rate",
          description: "Quick location helps recover stolen vehicles"
        },
        {
          metric: "Maintenance Cost",
          improvement: "25% reduction",
          description: "Usage data helps optimize maintenance schedules"
        }
      ]}
      comparisonData={[
        { feature: "GPS Accuracy", basic: "±15m", standard: "±10m", premium: "±5m" },
        { feature: "Update Frequency", basic: "5 min intervals", standard: "1 min intervals", premium: "30 sec intervals" },
        { feature: "Battery Life", basic: "10 days", standard: "20 days", premium: "30+ days" },
        { feature: "Waterproofing", basic: "IP54", standard: "IP65", premium: "IP67" },
        { feature: "Geofencing", basic: "Limited", standard: "Unlimited", premium: "Advanced" },
        { feature: "Data Storage", basic: "30 days", standard: "6 months", premium: "2 years" },
        { feature: "Support", basic: "Email", standard: "Phone + Email", premium: "24/7 Dedicated" },
        { feature: "Warranty", basic: "1 year", standard: "2 years", premium: "3 years" }
      ]}
      securityCompliance={[
        "ISO 9001 Manufacturing Quality",
        "IP65 Weather Resistance Rating",
        "RoHS Compliance",
        "CE Marking Standards",
        "Data Encryption (AES-256)",
        "HTTPS Secure Connection",
        "Regular Firmware Updates",
        "No AIS140 Restrictions",
        "Flexible Carrier Support",
        "Privacy-Compliant Tracking"
      ]}
    />
  );
}
