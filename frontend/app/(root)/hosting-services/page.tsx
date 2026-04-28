"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Cloud, Zap, Shield, Clock, Users, BarChart3 } from "lucide-react";

export default function HostingServices() {
  return (
    <ProductDetailTemplate
      productName="Hosting Services"
      productSubtitle="Web Hosting Solutions"
      description="Reliable web hosting with fast performance, security, and excellent uptime for your website and applications."
      icon={Cloud}
      overviewTitle="Fast & Reliable Web Hosting"
      overviewText="Host your website with guaranteed uptime, automatic backups, and one-click installations for popular platforms."
      highlights={["Shared hosting", "Dedicated hosting", "Automatic backups", "99.9% uptime"]}
      features={[
        { icon: Cloud, title: "Web Hosting", description: "Shared, VPS, and dedicated hosting" },
        { icon: Zap, title: "Performance", description: "SSD storage and CDN" },
        { icon: Shield, title: "Security", description: "SSL certificates and firewalls" },
        { icon: Clock, title: "Backups", description: "Automatic daily backups" },
        { icon: Users, title: "Support", description: "24/7 technical support" },
        { icon: BarChart3, title: "Control Panel", description: "Easy control panel access" }
      ]}
      useCases={[
        { title: "Business Website", description: "Host your business website" },
        { title: "E-Commerce", description: "E-commerce website hosting" },
        { title: "Blog", description: "Personal and corporate blogs" },
        { title: "Portfolio", description: "Creative portfolio websites" }
      ]}
      pricingPlans={[
        { name: "Shared", price: "₹300/month", features: ["5 websites", "50GB space", "Email accounts"] },
        { name: "VPS", price: "₹1000/month", features: ["Multiple sites", "Better performance", "Root access"], highlight: true },
        { name: "Dedicated", price: "₹3000/month", features: ["Full server", "Maximum performance", "Dedicated support"] }
      ]}
      ctaHeading="Host Your Website?"
      ctaText="Get your website online with reliable hosting and support"
      technicalSpecs={[
        { label: "Storage Options", value: "50GB to unlimited SSD" },
        { label: "Bandwidth", value: "Unlimited data transfer" },
        { label: "Uptime SLA", value: "99.9% guaranteed" },
        { label: "Email Accounts", value: "Unlimited per plan" },
        { label: "One-click Install", value: "WordPress, Joomla, Drupal" },
        { label: "PHP Versions", value: "PHP 5.6 to 8.2" }
      ]}
      integrations={[
        { name: "Website Builders", description: "WordPress, Wix, Joomla support" },
        { name: "Email Services", description: "Email hosting with autoresponders" },
        { name: "SSL Certificates", description: "Free SSL with all plans" },
        { name: "CDN", description: "CloudFlare CDN integration" },
        { name: "Backup Services", description: "Automatic daily backups" },
        { name: "Domain Registration", description: "Free domain with annual plans" }
      ]}
      roiBenefits={[
        {
          metric: "Page Load Speed",
          improvement: "50% faster",
          description: "SSD storage and CDN ensure fast loading"
        },
        {
          metric: "Downtime Cost",
          improvement: "99.9% prevention",
          description: "Guaranteed uptime SLA protects revenue"
        },
        {
          metric: "Security",
          improvement: "99.95% protection",
          description: "Built-in SSL and firewalls protect data"
        },
        {
          metric: "Technical Management",
          improvement: "100% handled",
          description: "Let us handle server management"
        }
      ]}
      comparisonData={[
        { feature: "Websites", basic: "5", standard: "Unlimited", premium: "Unlimited" },
        { feature: "Storage", basic: "50GB", standard: "500GB", premium: "Unlimited" },
        { feature: "Email Accounts", basic: "10", standard: "Unlimited", premium: "Unlimited" },
        { feature: "SSL Certificate", basic: "Shared", standard: "Free SSL", premium: "Free SSL" },
        { feature: "Backups", basic: "Weekly", standard: "Daily", premium: "Daily" },
        { feature: "Support", basic: "Email", standard: "24/7 Chat", premium: "24/7 Phone" },
        { feature: "Control Panel", basic: "cPanel", standard: "cPanel", premium: "Custom" },
        { feature: "Uptime Guarantee", basic: "99.5%", standard: "99.9%", premium: "99.99%" }
      ]}
      securityCompliance={[
        "SSL/TLS Encryption (Free)",
        "Daily Automated Backups",
        "DDoS Protection",
        "Web Application Firewall",
        "Malware Scanning",
        "Regular Security Updates",
        "PCI DSS Compliance",
        "GDPR Compliance",
        "Data Center Security",
        "Disaster Recovery Plan"
      ]}
    />
  );
}
