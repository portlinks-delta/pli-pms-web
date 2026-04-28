"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Shield, BarChart3, Clock, Zap, Users } from "lucide-react";


export default function CCTVSystems() {
  return (
    <ProductDetailTemplate
      productName="CCTV Systems"
      productSubtitle="Video Surveillance Solutions"
      description="Complete CCTV surveillance systems with HD cameras, NVR, and cloud storage for security monitoring."
      icon={Shield}
      overviewTitle="Professional Surveillance"
      overviewText="Install comprehensive CCTV systems with high-definition cameras, local storage, and optional cloud backup."
      highlights={["HD cameras", "24/7 recording", "Remote viewing", "Cloud backup"]}
      features={[
        { icon: Shield, title: "Security", description: "Professional security surveillance" },
        { icon: Zap, title: "HD Quality", description: "High-definition camera quality" },
        { icon: Clock, title: "24/7 Recording", description: "Continuous recording capability" },
        { icon: Users, title: "Remote Access", description: "Remote monitoring from anywhere" },
        { icon: BarChart3, title: "Storage", description: "Local and cloud storage" },
        { icon: Shield, title: "Alerts", description: "Motion detection and alerts" }
      ]}
      useCases={[
        { title: "Office Security", description: "Monitor office premises" },
        { title: "Retail Stores", description: "Retail theft prevention" },
        { title: "Parking Lot", description: "Parking area surveillance" },
        { title: "Warehouse", description: "Warehouse and factory monitoring" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹80,000", features: ["4 cameras", "1TB storage", "Local NVR"] },
        { name: "Professional", price: "₹1,50,000", features: ["8 cameras", "2TB storage", "Cloud backup"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Multiple camera setup", "Advanced storage", "24/7 monitoring"] }
      ]}
      ctaHeading="Secure Your Premises?"
      ctaText="Install professional CCTV surveillance for complete security"
      technicalSpecs={[
        { label: "Camera Resolution", value: "2MP to 8MP HD/4K options" },
        { label: "Night Vision", value: "IR range up to 30 meters" },
        { label: "Recording Speed", value: "24/7 continuous recording" },
        { label: "Storage Capacity", value: "1TB to 16TB NVR options" },
        { label: "Viewing Angle", value: "90-110 degrees wide angle" },
        { label: "Operating Temperature", value: "-10°C to +50°C" }
      ]}
      integrations={[
        { name: "Cloud Storage", description: "Automatic cloud backup for critical footage" },
        { name: "Mobile Apps", description: "iOS and Android real-time viewing" },
        { name: "Web Dashboard", description: "Remote monitoring and playback" },
        { name: "Motion Detection", description: "Automatic alerts on motion detection" },
        { name: "Email Alerts", description: "Email notifications for incidents" },
        { name: "Facial Recognition", description: "Optional AI-powered facial recognition" }
      ]}
      roiBenefits={[
        {
          metric: "Crime Deterrence",
          improvement: "70% reduction",
          description: "Visible cameras deter criminal activity"
        },
        {
          metric: "Loss Prevention",
          improvement: "85% reduction",
          description: "Recorded evidence reduces theft and fraud"
        },
        {
          metric: "Investigation Time",
          improvement: "60% faster",
          description: "Clear video evidence accelerates investigations"
        },
        {
          metric: "Insurance Premiums",
          improvement: "15% reduction",
          description: "Better security can reduce insurance costs"
        }
      ]}
      comparisonData={[
        { feature: "Camera Count", basic: "4", standard: "8", premium: "16+" },
        { feature: "Resolution", basic: "2MP", standard: "4MP", premium: "8MP" },
        { feature: "Night Vision", basic: "✓", standard: "✓", premium: "✓" },
        { feature: "Cloud Storage", basic: "✗", standard: "7 days", premium: "30 days" },
        { feature: "Remote Access", basic: "Local only", standard: "Mobile app", premium: "Full web access" },
        { feature: "Storage Type", basic: "Local NVR", standard: "NVR + Cloud", premium: "Hybrid" },
        { feature: "Support", basic: "Email", standard: "Phone", premium: "24/7 Dedicated" },
        { feature: "Warranty", basic: "1 year", standard: "2 years", premium: "3 years" }
      ]}
      securityCompliance={[
        "ISO 9001 Quality Management",
        "CE Marking Standards",
        "Data Protection & Privacy Compliance",
        "GDPR Compliant Cloud Storage",
        "Video Data Encryption",
        "Network Security Standards",
        "Regular Security Updates",
        "Tamper-proof Recording",
        "Audit Trail for Access",
        "Data Retention Policies"
      ]}
    />
  );
}
