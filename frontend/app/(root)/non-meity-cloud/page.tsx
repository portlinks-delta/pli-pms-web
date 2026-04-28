"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Cloud, Zap, Shield, BarChart3, Clock, Users } from "lucide-react";

export default function NonMeitYCloud() {
  return (
    <ProductDetailTemplate
      productName="Non-MeitY Cloud Server"
      productSubtitle="Private Cloud Hosting"
      description="Private cloud server solutions with flexible infrastructure for organizations not requiring government compliance."
      icon={Cloud}
      overviewTitle="Flexible Cloud Infrastructure"
      overviewText="Deploy applications on our private cloud infrastructure with full flexibility, scalability, and competitive pricing."
      highlights={["Auto-scaling", "Flexible billing", "Global networks", "Easy migration"]}
      features={[
        { icon: Cloud, title: "Cloud Computing", description: "Flexible cloud infrastructure" },
        { icon: Zap, title: "Performance", description: "High-performance infrastructure" },
        { icon: Shield, title: "Security", description: "Enterprise security features" },
        { icon: BarChart3, title: "Analytics", description: "Usage analytics and reporting" },
        { icon: Clock, title: "Reliability", description: "99.95% uptime guarantee" },
        { icon: Users, title: "Support", description: "24/7 customer support" }
      ]}
      useCases={[
        { title: "Startups", description: "Cost-effective cloud for startups" },
        { title: "SaaS Apps", description: "SaaS application hosting" },
        { title: "Development", description: "Development and testing environment" },
        { title: "Backup", description: "Backup and disaster recovery" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹1000/month", features: ["1 vCPU", "1GB RAM", "25GB storage"] },
        { name: "Growth", price: "₹3000/month", features: ["2 vCPU", "4GB RAM", "100GB storage", "Support"], highlight: true },
        { name: "Scale", price: "₹7000/month", features: ["4 vCPU", "16GB RAM", "500GB storage", "Dedicated support"] }
      ]}
      ctaHeading="Scale Your Application?"
      ctaText="Deploy on our private cloud and grow your application without infrastructure concerns"
      technicalSpecs={[
        { label: "Compute Options", value: "1GB to 64GB RAM instances" },
        { label: "Storage", value: "25GB to 5TB SSD options" },
        { label: "Bandwidth", value: "Unlimited data transfer" },
        { label: "Uptime SLA", value: "99.95% guaranteed" },
        { label: "Region Options", value: "Multiple data centers" },
        { label: "Scaling", value: "Auto-scaling available" }
      ]}
      integrations={[
        { name: "Managed Databases", description: "MySQL, PostgreSQL, MongoDB" },
        { name: "Containerization", description: "Docker and Kubernetes support" },
        { name: "CI/CD Pipelines", description: "GitHub, GitLab integration" },
        { name: "Object Storage", description: "S3-compatible storage" },
        { name: "CDN Services", description: "Content delivery network" },
        { name: "Backup Services", description: "Automated backup and recovery" }
      ]}
      roiBenefits={[
        {
          metric: "Infrastructure Cost",
          improvement: "60% savings",
          description: "Pay-as-you-go model eliminates upfront costs"
        },
        {
          metric: "Scalability",
          improvement: "Unlimited",
          description: "Auto-scale handles traffic spikes"
        },
        {
          metric: "Deployment Speed",
          improvement: "10x faster",
          description: "Deploy in minutes vs weeks"
        },
        {
          metric: "Reliability",
          improvement: "99.95% uptime",
          description: "Redundant infrastructure ensures availability"
        }
      ]}
      comparisonData={[
        { feature: "Compute Power", basic: "1 vCPU", standard: "2 vCPU", premium: "4+ vCPU" },
        { feature: "Memory", basic: "1GB", standard: "4GB", premium: "16GB+" },
        { feature: "Storage", basic: "25GB", standard: "100GB", premium: "500GB+" },
        { feature: "Auto-scaling", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "Managed Services", basic: "✗", standard: "Limited", premium: "Full" },
        { feature: "Backups", basic: "Weekly", standard: "Daily", premium: "Hourly" },
        { feature: "Support", basic: "Email", standard: "24/7", premium: "24/7 + Dedicated" },
        { feature: "SLA", basic: "99%", standard: "99.95%", premium: "99.99%" }
      ]}
      securityCompliance={[
        "Firewall Protection",
        "DDoS Mitigation",
        "SSL/TLS Encryption",
        "Data Encryption at Rest",
        "Regular Backups",
        "Security Groups",
        "VPC Isolation",
        "Network Monitoring",
        "Compliance Standards",
        "Disaster Recovery"
      ]}
    />
  );
}
