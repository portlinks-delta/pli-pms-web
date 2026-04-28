"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Globe, Zap, Users, BarChart3, Shield, Clock } from "lucide-react";

export default function DynamicWebsite() {
  return (
    <ProductDetailTemplate
      productName="Dynamic Website with Admin Panel"
      productSubtitle="Content Management System"
      description="Full-featured dynamic website with admin panel for easy content management and SEO optimization."
      icon={Globe}
      overviewTitle="Manage Your Website Easily"
      overviewText="Get a dynamic website with admin panel allowing you to update content, manage products, and track analytics easily."
      highlights={["Content management", "Admin panel", "Product catalog", "Blog system"]}
      features={[
        { icon: Globe, title: "Dynamic Website", description: "Fully dynamic content management system" },
        { icon: Users, title: "Admin Panel", description: "Easy-to-use admin dashboard" },
        { icon: BarChart3, title: "Analytics", description: "Built-in analytics and reporting" },
        { icon: Shield, title: "Security", description: "Advanced security features" },
        { icon: Zap, title: "Performance", description: "Optimized for speed" },
        { icon: Clock, title: "Maintenance", description: "Ongoing support and updates" }
      ]}
      useCases={[
        { title: "E-Commerce", description: "Online store with product management" },
        { title: "Blog", description: "Blog with content management" },
        { title: "News Portal", description: "News and content website" },
        { title: "Community Site", description: "Community and membership site" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹80,000", features: ["Dynamic pages", "Basic CMS", "3 months hosting"] },
        { name: "Professional", price: "₹1,50,000", features: ["Full CMS", "E-commerce ready", "6 months hosting", "Blog system"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Full custom CMS", "Advanced features", "1 year support", "Custom hosting"] }
      ]}
      ctaHeading="Create Your Dynamic Website?"
      ctaText="Get a professional website with easy content management"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based CMS" },
        { label: "Database", value: "PostgreSQL with auto-scaling" },
        { label: "Page Load Speed", value: "<2 seconds average" },
        { label: "Concurrent Users", value: "10,000+ simultaneous" },
        { label: "Uptime SLA", value: "99.9% guaranteed" },
        { label: "Storage Included", value: "50GB to unlimited options" }
      ]}
      integrations={[
        { name: "Payment Gateways", description: "Razorpay, Paytm, PayPal integration" },
        { name: "Email Services", description: "Newsletter and notification emails" },
        { name: "Analytics Tools", description: "Google Analytics and custom tracking" },
        { name: "Social Media", description: "Social sharing and feeds" },
        { name: "Backup Services", description: "Automatic daily backups" },
        { name: "SEO Tools", description: "Built-in SEO optimization" }
      ]}
      roiBenefits={[
        {
          metric: "Time to Launch",
          improvement: "80% faster",
          description: "Pre-built templates accelerate launch"
        },
        {
          metric: "Maintenance Time",
          improvement: "90% reduction",
          description: "CMS eliminates technical maintenance"
        },
        {
          metric: "Content Updates",
          improvement: "Instant deployment",
          description: "No technical knowledge required for updates"
        },
        {
          metric: "SEO Performance",
          improvement: "40% improvement",
          description: "Optimized for search engine rankings"
        }
      ]}
      comparisonData={[
        { feature: "Admin Panel", basic: "Basic", standard: "Advanced", premium: "Custom" },
        { feature: "Product Management", basic: "Limited", standard: "Full e-commerce", premium: "Full + Custom" },
        { feature: "Blog System", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "SEO Tools", basic: "Basic", standard: "Advanced", premium: "Custom" },
        { feature: "Page Load Speed", basic: "3-4 sec", standard: "< 2 sec", premium: "< 1 sec" },
        { feature: "Hosting Included", basic: "Shared", standard: "Dedicated", premium: "Premium" },
        { feature: "Support", basic: "Email", standard: "24/7", premium: "24/7 + Dedicated" },
        { feature: "Custom Development", basic: "Limited", standard: "Moderate", premium: "Unlimited" }
      ]}
      securityCompliance={[
        "SSL/TLS Encryption",
        "PCI DSS Compliance",
        "GDPR Data Protection",
        "Automated Backups",
        "DDoS Protection",
        "Web Application Firewall",
        "Malware Scanning",
        "Regular Security Updates",
        "Vulnerability Patches",
        "Incident Response Plan"
      ]}
    />
  );
}
