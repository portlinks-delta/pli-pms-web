"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Cloud, Shield, BarChart3, Clock, Users, Zap } from "lucide-react";

export default function CloudServerMeitY() {
  return (
    <ProductDetailTemplate
      productName="Cloud Server (MeitY Certified)"
      productSubtitle="Government-Compliant Cloud Hosting"
      description="MeitY-certified cloud server solutions for government and enterprise applications with complete compliance and security."
      icon={Cloud}
      overviewTitle="Compliant Cloud Infrastructure"
      overviewText="Deploy on MeitY-certified cloud infrastructure meeting all government and enterprise compliance requirements."
      highlights={["MeitY certified", "Data localization", "High security", "Compliance ready"]}
      features={[
        { icon: Shield, title: "Compliance", description: "Full MeitY certification compliance" },
        { icon: Cloud, title: "Scalability", description: "Auto-scaling cloud infrastructure" },
        { icon: BarChart3, title: "Performance", description: "High-performance cloud computing" },
        { icon: Clock, title: "Reliability", description: "99.99% uptime SLA" },
        { icon: Users, title: "Support", description: "Dedicated support team" },
        { icon: Zap, title: "Security", description: "Multiple security layers" }
      ]}
      useCases={[
        { title: "Government Applications", description: "Government portal and applications" },
        { title: "Enterprise Cloud", description: "Enterprise cloud applications" },
        { title: "Data Centers", description: "Secure data center infrastructure" },
        { title: "Sensitive Data", description: "Handling sensitive government data" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹2000/month", features: ["1 vCPU", "2GB RAM", "50GB storage"] },
        { name: "Professional", price: "₹5000/month", features: ["2 vCPU", "8GB RAM", "200GB storage", "24/7 support"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Dedicated resources", "Custom compliance", "Dedicated support"] }
      ]}
      ctaHeading="Deploy on Compliant Cloud?"
      ctaText="Schedule a consultation for MeitY-certified cloud infrastructure"
    />
  );
}

