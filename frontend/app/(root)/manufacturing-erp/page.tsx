"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Factory, BarChart3, Users, Zap, Clock, Package } from "lucide-react";

export default function ManufacturingERP() {
  return (
    <ProductDetailTemplate
      productName="Manufacturing ERP"
      productSubtitle="Production Management System"
      description="Complete manufacturing execution system with production planning, quality control, and inventory management."
      icon={Factory}
      overviewTitle="Advanced Manufacturing Control"
      overviewText="Streamline manufacturing operations with integrated production planning, real-time execution monitoring, and comprehensive quality management."
      highlights={[
        "Production scheduling",
        "Quality control",
        "Inventory tracking",
        "Performance monitoring",
      ]}
      features={[
        {
          icon: Clock,
          title: "Production Planning",
          description: "Optimize production schedules and workflows",
        },
        {
          icon: Package,
          title: "Inventory Management",
          description: "Real-time inventory tracking and optimization",
        },
        {
          icon: Users,
          title: "Workforce Management",
          description: "Manage workforce and task assignments",
        },
        {
          icon: Zap,
          title: "Real-time Execution",
          description: "Monitor production floor in real-time",
        },
        {
          icon: BarChart3,
          title: "Quality Metrics",
          description: "Track and improve quality metrics",
        },
        {
          icon: Factory,
          title: "Machine Monitoring",
          description: "Equipment maintenance and performance tracking",
        },
      ]}
      useCases={[
        {
          title: "Mass Production",
          description: "Manage large-scale manufacturing operations",
        },
        {
          title: "Job Manufacturing",
          description: "Handle custom and job-based manufacturing",
        },
        {
          title: "Quality Assurance",
          description: "Implement comprehensive QA processes",
        },
        {
          title: "Supply Chain",
          description: "Integrate with supply chain operations",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹75,000",
          features: [
            "Single production line",
            "Basic reporting",
            "Email support",
          ],
        },
        {
          name: "Professional",
          price: "₹1,50,000",
          features: [
            "Multiple lines",
            "Advanced analytics",
            "24/7 support",
            "Quality module",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited lines",
            "Custom workflows",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Enhance Your Manufacturing Efficiency?"
      ctaText="Schedule a demo and discover how ERP improves production and quality"
      technicalSpecs={[
        { label: "Platform", value: "Cloud and On-premise options" },
        { label: "Database", value: "PostgreSQL with real-time sync" },
        { label: "Production Lines", value: "Unlimited scalability" },
        { label: "Real-time Monitoring", value: "Sub-second updates" },
        { label: "API Rate Limit", value: "10,000 requests/hour" },
        { label: "Data Retention", value: "10 years archive" },
      ]}
      integrations={[
        {
          name: "Machine Monitoring Systems",
          description: "IoT and PLC integration",
        },
        {
          name: "Accounting Software",
          description: "Tally and SAP integration",
        },
        {
          name: "Quality Management Systems",
          description: "Defect tracking and analysis",
        },
        {
          name: "Supply Chain Systems",
          description: "Supplier and inventory management",
        },
        { name: "HR Systems", description: "Workforce management integration" },
        { name: "Energy Monitoring", description: "Utility and cost tracking" },
      ]}
      roiBenefits={[
        {
          metric: "Production Efficiency",
          improvement: "25% increase",
          description:
            "Real-time monitoring and optimization of production workflows",
        },
        {
          metric: "Downtime Reduction",
          improvement: "40% reduction",
          description:
            "Predictive maintenance prevents unexpected equipment failures",
        },
        {
          metric: "Quality Improvement",
          improvement: "20% fewer defects",
          description: "Real-time quality control and automated inspection",
        },
        {
          metric: "Waste Reduction",
          improvement: "30% less scrap",
          description: "Better resource planning and consumption tracking",
        },
      ]}
      comparisonData={[
        {
          feature: "Production Scheduling",
          basic: "Manual",
          standard: "Semi-auto",
          premium: "Full Auto",
        },
        {
          feature: "Production Lines",
          basic: "1",
          standard: "5",
          premium: "Unlimited",
        },
        { feature: "Quality Module", basic: "✗", standard: "✓", premium: "✓" },
        {
          feature: "Real-time Tracking",
          basic: "Hourly",
          standard: "Real-time",
          premium: "Real-time",
        },
        {
          feature: "Machine Monitoring",
          basic: "✗",
          standard: "Limited",
          premium: "Full",
        },
        {
          feature: "Analytics",
          basic: "Basic",
          standard: "Advanced",
          premium: "Predictive",
        },
        {
          feature: "Mobile Access",
          basic: "✗",
          standard: "Read-only",
          premium: "Full control",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Onsite",
        },
      ]}
      securityCompliance={[
        "ISO 27001 Information Security",
        "ISO 9001 Quality Management",
        "ISO 45001 Occupational Health",
        "SOC 2 Type II Compliance",
        "AES-256 Encryption",
        "Production Data Privacy",
        "Regular Security Audits",
        "Complete Audit Trails",
        "Automated Backup Systems",
        "Disaster Recovery Planning",
      ]}
    />
  );
}
