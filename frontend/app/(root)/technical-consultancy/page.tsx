"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Users, BarChart3, Shield, Clock, FileText } from "lucide-react";

export default function TechnicalConsultancy() {
  return (
    <ProductDetailTemplate
      productName="Technical Consultancy"
      productSubtitle="Expert Technology Advice"
      description="Expert technical consulting for infrastructure, technology selection, and IT strategy planning."
      icon={Zap}
      overviewTitle="Strategic Technical Guidance"
      overviewText="Get expert advice on technology architecture, IT strategy, infrastructure planning, and digital transformation."
      highlights={["Architecture design", "Technology selection", "Strategy planning", "Best practices"]}
      features={[
        { icon: Zap, title: "Architecture Design", description: "Design optimal technology architecture" },
        { icon: Users, title: "Team Training", description: "Train your team on best practices" },
        { icon: BarChart3, title: "Performance Optimization", description: "Optimize system performance" },
        { icon: Shield, title: "Security Assessment", description: "Assess and improve security" },
        { icon: FileText, title: "Documentation", description: "Create comprehensive documentation" },
        { icon: Clock, title: "Ongoing Support", description: "Continuous advisory support" }
      ]}
      useCases={[
        { title: "Digital Transformation", description: "Plan your digital transformation" },
        { title: "Technology Selection", description: "Choose right technologies" },
        { title: "Infrastructure Planning", description: "Plan IT infrastructure" },
        { title: "Performance Tuning", description: "Optimize existing systems" }
      ]}
      pricingPlans={[
        { name: "Quick Consultation", price: "₹50,000", features: ["Single consultation", "One day", "Report provided"] },
        { name: "Project Consulting", price: "₹1,00,000", features: ["Ongoing consulting", "Monthly meetings", "Detailed plans"], highlight: true },
        { name: "Strategy Planning", price: "Custom", features: ["Full IT strategy", "Multiple consultations", "Executive reports"] }
      ]}
      ctaHeading="Need Technical Guidance?"
      ctaText="Schedule a consultation with our technology experts"
      technicalSpecs={[
        { label: "Expertise", value: "20+ technology domains" },
        { label: "Consultant Experience", value: "10-25+ years average" },
        { label: "Industry Coverage", value: "Finance, Healthcare, Retail, Manufacturing" },
        { label: "Delivery Mode", value: "On-site, Remote, Hybrid" },
        { label: "Documentation", value: "Comprehensive reports & roadmaps" },
        { label: "Follow-up", value: "3-12 month engagement options" }
      ]}
      integrations={[
        { name: "Technology Assessments", description: "Current state analysis" },
        { name: "Architecture Design", description: "Solution architecture planning" },
        { name: "ROI Analysis", description: "Cost-benefit analysis" },
        { name: "Risk Assessment", description: "Technology risk evaluation" },
        { name: "Compliance Review", description: "Regulatory compliance assessment" },
        { name: "Best Practices", description: "Industry best practices guidance" }
      ]}
      roiBenefits={[
        {
          metric: "Technology Cost",
          improvement: "30% savings",
          description: "Right technology selection reduces spending"
        },
        {
          metric: "Implementation Time",
          improvement: "40% faster",
          description: "Expert guidance accelerates projects"
        },
        {
          metric: "Project Success",
          improvement: "95% success rate",
          description: "Expert guidance minimizes failures"
        },
        {
          metric: "Strategic Value",
          improvement: "Significant",
          description: "Better technology strategy drives business value"
        }
      ]}
      comparisonData={[
        { feature: "Consultation Type", basic: "Single meeting", standard: "Project consulting", premium: "Strategic planning" },
        { feature: "Duration", basic: "1 day", standard: "Monthly", premium: "Ongoing" },
        { feature: "Deliverables", basic: "Notes", standard: "Reports & Plans", premium: "Comprehensive Roadmap" },
        { feature: "Team Training", basic: "✗", standard: "Limited", premium: "Full" },
        { feature: "Implementation Support", basic: "✗", standard: "Limited", premium: "Full" },
        { feature: "Follow-up", basic: "✗", standard: "Monthly", premium: "As needed" },
        { feature: "Cost", basic: "₹50K", standard: "₹1,00K", premium: "Custom" },
        { feature: "Expertise Level", basic: "Senior", standard: "Principal", premium: "Principal + Team" }
      ]}
      securityCompliance={[
        "NDA & Confidentiality",
        "Professional Certifications",
        "Industry Standards Knowledge",
        "Compliance Expertise",
        "Risk Management",
        "Best Practices Alignment",
        "Documentation Standards",
        "Quality Assurance",
        "Ethical Practices",
        "Continuous Learning"
      ]}
    />
  );
}
