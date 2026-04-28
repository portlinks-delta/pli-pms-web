"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Globe, Zap, Users, BarChart3, Shield, Clock } from "lucide-react";

export default function StaticWebsite() {
  return (
    <ProductDetailTemplate
      productName="Static Website Development"
      productSubtitle="Professional Website Design"
      description="Professional static website development (single and multi-page) with responsive design and SEO optimization."
      icon={Globe}
      overviewTitle="Professional Web Presence"
      overviewText="Get a beautiful, responsive website for your business with professional design and SEO optimization."
      highlights={["Responsive design", "SEO ready", "Fast loading", "Mobile optimized"]}
      features={[
        { icon: Globe, title: "Website Design", description: "Professional website design" },
        { icon: Zap, title: "Performance", description: "Fast loading speed" },
        { icon: Users, title: "Responsive", description: "Works on all devices" },
        { icon: BarChart3, title: "SEO", description: "SEO optimization" },
        { icon: Shield, title: "Security", description: "SSL security" },
        { icon: Clock, title: "Hosting", description: "Website hosting included" }
      ]}
      useCases={[
        { title: "Business Website", description: "Showcase your business online" },
        { title: "Portfolio", description: "Professional portfolio website" },
        { title: "Product Info", description: "Product information website" },
        { title: "Landing Page", description: "Effective landing pages" }
      ]}
      pricingPlans={[
        { name: "Single Page", price: "₹30,000", features: ["1 page", "Mobile responsive", "3 months hosting"] },
        { name: "Multi-Page", price: "₹60,000", features: ["Up to 10 pages", "Mobile responsive", "6 months hosting", "SEO"], highlight: true },
        { name: "Custom", price: "Custom", features: ["Custom design", "Unlimited pages", "1 year hosting", "Support"] }
      ]}
      ctaHeading="Get Your Website Online?"
      ctaText="Let us create a professional website for your business"
      technicalSpecs={[
        { label: "Technology Stack", value: "HTML5, CSS3, JavaScript modern web" },
        { label: "Page Load Speed", value: "< 2 seconds average" },
        { label: "Mobile Optimization", value: "Responsive design 100%" },
        { label: "Browser Support", value: "All modern browsers" },
        { label: "SEO Ready", value: "Meta tags, sitemap, robots.txt" },
        { label: "Hosting Included", value: "CDN and fast servers" }
      ]}
      integrations={[
        { name: "Domain Registration", description: "Domain setup and management" },
        { name: "SSL Certificate", description: "Free HTTPS SSL certificate" },
        { name: "Analytics", description: "Google Analytics integration" },
        { name: "Contact Forms", description: "Email notification systems" },
        { name: "Social Media", description: "Social sharing buttons" },
        { name: "Email Marketing", description: "Newsletter integration" }
      ]}
      roiBenefits={[
        {
          metric: "Launch Time",
          improvement: "2-4 weeks",
          description: "Quick deployment gets you online fast"
        },
        {
          metric: "Cost Efficiency",
          improvement: "80% savings",
          description: "Static sites are much cheaper to host"
        },
        {
          metric: "Page Speed",
          improvement: "300% faster",
          description: "Static content loads instantly"
        },
        {
          metric: "SEO Performance",
          improvement: "40% better",
          description: "Fast load speed improves search rankings"
        }
      ]}
      comparisonData={[
        { feature: "Website Size", basic: "1-5 pages", standard: "Up to 10 pages", premium: "Custom" },
        { feature: "Design Customization", basic: "Template", standard: "Custom design", premium: "Full custom" },
        { feature: "Hosting Included", basic: "3 months", standard: "6 months", premium: "1 year" },
        { feature: "Revisions", basic: "2", standard: "5", premium: "Unlimited" },
        { feature: "SEO Optimization", basic: "Basic", standard: "Full", premium: "Advanced" },
        { feature: "Maintenance", basic: "Extra cost", standard: "Included", premium: "Included" },
        { feature: "Support", basic: "Email", standard: "Email", premium: "24/7" },
        { feature: "Turnaround Time", basic: "4 weeks", standard: "2-3 weeks", premium: "1-2 weeks" }
      ]}
      securityCompliance={[
        "SSL/TLS Encryption",
        "HTTPS Security",
        "DDoS Protection",
        "Web Application Firewall",
        "Regular Backups",
        "Malware Scanning",
        "GDPR Compliant",
        "Accessibility Standards",
        "Performance Optimization",
        "Search Engine Friendly"
      ]}
    />
  );
}
