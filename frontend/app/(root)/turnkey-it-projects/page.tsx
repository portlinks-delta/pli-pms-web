"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Users, BarChart3, Shield, Clock, FileText } from "lucide-react";

export default function TurnkeyITProjects() {
  return (
    <ProductDetailTemplate
      productName="Turnkey End-to-End IT Projects"
      productSubtitle="Complete Project Solutions"
      description="Full-service IT project delivery from planning to deployment including infrastructure, software, and ongoing support."
      icon={Zap}
      overviewTitle="Complete Project Solutions"
      overviewText="We handle all aspects of your IT project including planning, development, infrastructure setup, deployment, and ongoing maintenance."
      highlights={["Planning & design", "Development", "Infrastructure", "Deployment support"]}
      features={[
        { icon: FileText, title: "Project Planning", description: "Comprehensive project planning and design" },
        { icon: Zap, title: "Development", description: "Full software development services" },
        { icon: Users, title: "Team", description: "Dedicated project team and coordination" },
        { icon: Shield, title: "Quality Assurance", description: "Comprehensive testing and QA" },
        { icon: Clock, title: "Timeline Management", description: "On-time project delivery" },
        { icon: BarChart3, title: "Support", description: "Post-deployment support and maintenance" }
      ]}
      useCases={[
        { title: "Digital Transformation", description: "Complete digital transformation projects" },
        { title: "Infrastructure Setup", description: "Complete IT infrastructure implementation" },
        { title: "Software Deployment", description: "Enterprise software deployment" },
        { title: "System Integration", description: "System integration and migration" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹5,00,000", features: ["Small project", "3-6 months", "Basic support"] },
        { name: "Professional", price: "₹15,00,000", features: ["Medium project", "6-12 months", "6 months support"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Large project", "Custom timeline", "1 year support"] }
      ]}
      ctaHeading="Ready for Your IT Project?"
      ctaText="Schedule a consultation to discuss your project requirements and timeline"
      technicalSpecs={[
        { label: "Project Delivery", value: "3-24+ months typical" },
        { label: "Team Size", value: "5-50+ professionals" },
        { label: "Infrastructure", value: "On-premise or cloud capable" },
        { label: "Technology Stack", value: "Latest enterprise technologies" },
        { label: "Quality Assurance", value: "Comprehensive testing protocols" },
        { label: "Documentation", value: "Complete system documentation" }
      ]}
      integrations={[
        { name: "Planning & Design", description: "Project planning and design" },
        { name: "Development", description: "Full software development" },
        { name: "Infrastructure", description: "Infrastructure setup and deployment" },
        { name: "Integration", description: "Third-party system integration" },
        { name: "Testing", description: "QA and user acceptance testing" },
        { name: "Deployment", description: "Production deployment and cutover" }
      ]}
      roiBenefits={[
        {
          metric: "Project Risk",
          improvement: "95% mitigation",
          description: "Experienced team minimizes project risks"
        },
        {
          metric: "Time to Value",
          improvement: "Accelerated",
          description: "End-to-end delivery speeds up value realization"
        },
        {
          metric: "Cost Predictability",
          improvement: "Fixed scope",
          description: "Clear contracts prevent cost overruns"
        },
        {
          metric: "Quality Assurance",
          improvement: "Enterprise grade",
          description: "Comprehensive testing ensures quality"
        }
      ]}
      comparisonData={[
        { feature: "Project Scope", basic: "Small", standard: "Medium", premium: "Large" },
        { feature: "Duration", basic: "3-6 months", standard: "6-12 months", premium: "12+ months" },
        { feature: "Team Dedicated", basic: "Shared", standard: "Shared", premium: "Dedicated" },
        { feature: "Infrastructure", basic: "Cloud only", standard: "Cloud/On-prem", premium: "Hybrid" },
        { feature: "Post-Launch Support", basic: "3 months", standard: "6 months", premium: "12 months" },
        { feature: "Customization", basic: "Limited", standard: "Moderate", premium: "Unlimited" },
        { feature: "Risk Management", basic: "Basic", standard: "Advanced", premium: "Enterprise" },
        { feature: "Governance", basic: "Standard", standard: "Standard", premium: "Custom" }
      ]}
      securityCompliance={[
        "Project Management Certification",
        "Security Best Practices",
        "Quality Assurance Standards",
        "Compliance Standards",
        "Data Protection",
        "Risk Management",
        "Change Management",
        "Documentation Standards",
        "Team Qualifications",
        "Insurance & Bonding"
      ]}
    />
  );
}

