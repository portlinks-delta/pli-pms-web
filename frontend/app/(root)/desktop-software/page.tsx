"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Users, BarChart3, Shield, Clock, FileText } from "lucide-react";

export default function DesktopSoftware() {
  return (
    <ProductDetailTemplate
      productName="Desktop Software Development"
      productSubtitle="Windows & Cross-Platform Applications"
      description="Professional desktop application development for Windows, macOS, and Linux with rich interfaces and offline capabilities."
      icon={Zap}
      overviewTitle="Build Desktop Applications"
      overviewText="Develop powerful desktop applications with rich user interfaces, offline functionality, and seamless data synchronization."
      highlights={["Windows applications", "Cross-platform apps", "Offline functionality", "Data synchronization"]}
      features={[
        { icon: Zap, title: "Performance", description: "High-performance desktop applications" },
        { icon: Users, title: "User Interface", description: "Rich and responsive user interfaces" },
        { icon: Shield, title: "Security", description: "Secure data storage and encryption" },
        { icon: FileText, title: "Database Support", description: "Multiple database integrations" },
        { icon: BarChart3, title: "Reporting", description: "Built-in reporting and analytics" },
        { icon: Clock, title: "Offline Support", description: "Works offline with sync capability" }
      ]}
      useCases={[
        { title: "Business Software", description: "ERP and business management systems" },
        { title: "Accounting Software", description: "Accounting and financial software" },
        { title: "Utility Tools", description: "System utilities and tools" },
        { title: "Engineering Tools", description: "Engineering and design applications" }
      ]}
      pricingPlans={[
        { name: "Basic", price: "₹1,50,000", features: ["Simple application", "Single platform", "3 months support"] },
        { name: "Professional", price: "₹3,00,000", features: ["Complex application", "Multi-platform", "6 months support", "Database integration"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Full enterprise solution", "1 year support", "Dedicated team"] }
      ]}
      ctaHeading="Build Your Desktop Application?"
      ctaText="Schedule a consultation with our desktop development team"
      technicalSpecs={[
        { label: "Development Stack", value: "C#/.NET, Python, C++, Electron" },
        { label: "Platforms Supported", value: "Windows, macOS, Linux" },
        { label: "Database Support", value: "SQL Server, PostgreSQL, SQLite" },
        { label: "Performance", value: "Optimized for <1GB memory usage" },
        { label: "Installation", value: "MSI, DMG, DEB installers" },
        { label: "Update Mechanism", value: "Automatic updates with rollback" }
       ]}
      integrations={[
        { name: "Database Systems", description: "SQL Server, Oracle, PostgreSQL" },
        { name: "Cloud APIs", description: "AWS, Azure, Google Cloud integration" },
        { name: "Payment Systems", description: "Stripe, PayPal, bank APIs" },
        { name: "Email Services", description: "SMTP and email service integration" },
        { name: "Hardware Devices", description: "USB, barcode scanner, printer support" },
        { name: "External APIs", description: "Custom REST API integration" }
      ]}
      roiBenefits={[
        {
          metric: "Development Timeline",
          improvement: "30% faster",
          description: "Proven frameworks and templates accelerate development"
        },
        {
          metric: "Performance",
          improvement: "10x faster",
          description: "Desktop apps are significantly faster than web apps"
        },
        {
          metric: "Offline Capability",
          improvement: "100% support",
          description: "Full functionality without internet connection"
        },
        {
          metric: "User Experience",
          improvement: "4.8/5 rating",
          description: "Native feel provides better user experience"
        }
      ]}
      comparisonData={[
        { feature: "Application Complexity", basic: "Simple", standard: "Moderate", premium: "Complex" },
        { feature: "Platform Support", basic: "Windows only", standard: "Windows + Mac", premium: "Windows + Mac + Linux" },
        { feature: "Database Integration", basic: "SQLite", standard: "SQL Server/PostgreSQL", premium: "Custom" },
        { feature: "Development Time", basic: "1-3 months", standard: "3-6 months", premium: "6+ months" },
        { feature: "Post-Launch Support", basic: "3 months", standard: "6 months", premium: "12 months" },
        { feature: "Source Code Ownership", basic: "Shared", standard: "Your IP", premium: "Your IP + Rights" },
        { feature: "Custom Features", basic: "Limited", standard: "Moderate", premium: "Unlimited" },
        { feature: "Maintenance", basic: "Shared", standard: "Shared + Updates", premium: "Dedicated" }
      ]}
      securityCompliance={[
        "ISO 27001 Security Standards",
        "OWASP Secure Coding Practices",
        "Code Signing Certificates",
        "Windows Defender Compatibility",
        "Data Encryption Standards",
        "User Access Controls",
        "Regular Security Audits",
        "Penetration Testing",
        "Secure Installation Process",
        "Update Security Mechanism"
      ]}
    />
  );
}
