"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  Heart,
  Users,
  DollarSign,
  FileText,
  Clock,
  BarChart3,
} from "lucide-react";

export default function HospitalManagement() {
  return (
    <ProductDetailTemplate
      productName="Hospital Management System"
      productSubtitle="Healthcare Facility Management"
      description="Comprehensive hospital management with patient records, auto-billing with SAP integration, and real-time medicine pricing."
      icon={Heart}
      overviewTitle="Complete Hospital Operations"
      overviewText="Manage all hospital operations including patient admissions, medical records, automated billing with SAP integration, and real-time pharmacy management."
      highlights={[
        "Patient management",
        "Auto billing",
        "SAP integration",
        "Medicine pricing",
      ]}
      features={[
        {
          icon: Users,
          title: "Patient Management",
          description: "Complete patient records and history",
        },
        {
          icon: DollarSign,
          title: "Auto Billing",
          description: "Automated billing with SAP integration",
        },
        {
          icon: FileText,
          title: "Medical Records",
          description: "Digital patient medical records",
        },
        {
          icon: Clock,
          title: "Appointment Scheduling",
          description: "Doctor and appointment scheduling",
        },
        {
          icon: Heart,
          title: "Pharmacy Integration",
          description: "Real-time medicine master with pricing",
        },
        {
          icon: BarChart3,
          title: "Reports",
          description: "Comprehensive hospital reports",
        },
      ]}
      useCases={[
        {
          title: "Multi-Specialty Hospital",
          description: "Manage complex multi-specialty hospitals",
        },
        {
          title: "Clinic Operations",
          description: "Small clinic and diagnostic center management",
        },
        {
          title: "Emergency Management",
          description: "Emergency ward and triage management",
        },
        {
          title: "Pharmacy Management",
          description: "Hospital pharmacy operations",
        },
      ]}
      pricingPlans={[
        {
          name: "Clinic",
          price: "₹1,00,000",
          features: ["Up to 50 beds", "Basic billing", "Email support"],
        },
        {
          name: "Hospital",
          price: "₹2,00,000",
          features: [
            "Up to 500 beds",
            "Auto billing",
            "SAP integration",
            "24/7 support",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: ["Unlimited beds", "Custom features", "Dedicated support"],
        },
      ]}
      ctaHeading="Modernize Your Hospital Operations?"
      ctaText="Schedule a demo and see how our system improves patient care and efficiency"
      technicalSpecs={[
        { label: "Platform", value: "Cloud & On-premise options" },
        { label: "Database", value: "HIPAA-compliant PostgreSQL" },
        { label: "Concurrent Users", value: "1,000+ staff members" },
        { label: "Patient Records", value: "Unlimited storage" },
        { label: "System Uptime", value: "99.99% SLA" },
        { label: "Data Redundancy", value: "Real-time backup replication" },
      ]}
      integrations={[
        { name: "SAP ERP", description: "Automated billing integration" },
        { name: "Tally", description: "Accounting data synchronization" },
        {
          name: "Lab Equipment",
          description: "Direct lab machine data import",
        },
        {
          name: "Pharmacy Systems",
          description: "Medicine inventory management",
        },
        {
          name: "Medical Devices",
          description: "Patient monitor data integration",
        },
        { name: "Insurance Portals", description: "Direct claim submission" },
      ]}
      roiBenefits={[
        {
          metric: "Billing Accuracy",
          improvement: "99.8%",
          description: "Automated billing reduces claim rejections and delays",
        },
        {
          metric: "Administrative Time",
          improvement: "60% reduction",
          description: "Automated workflows reduce manual data entry",
        },
        {
          metric: "Patient Admission",
          improvement: "50% faster",
          description: "Digital admission process speeds up patient onboarding",
        },
        {
          metric: "Revenue Per Bed",
          improvement: "25% increase",
          description:
            "Better resource utilization and reduced operational costs",
        },
      ]}
      comparisonData={[
        {
          feature: "Patient Records",
          basic: "1,000",
          standard: "10,000",
          premium: "Unlimited",
        },
        { feature: "Auto Billing", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "SAP Integration", basic: "✗", standard: "✓", premium: "✓" },
        {
          feature: "Medicine Master",
          basic: "Manual",
          standard: "Real-time",
          premium: "Real-time",
        },
        {
          feature: "Multi-department",
          basic: "1",
          standard: "5",
          premium: "Unlimited",
        },
        {
          feature: "Mobile App",
          basic: "✗",
          standard: "Doctor only",
          premium: "Full staff",
        },
        {
          feature: "Reports",
          basic: "Basic",
          standard: "Standard",
          premium: "Custom",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Dedicated",
        },
      ]}
      securityCompliance={[
        "HIPAA Compliance for Healthcare",
        "ISO 27001 Information Security",
        "ISO 9001 Quality Management",
        "Data Privacy Act Compliance",
        "AES-256 Encryption Standard",
        "Secure Patient Data Handling",
        "Regular Security Audits",
        "Role-based Access Control",
        "Automated Backup & Recovery",
        "Complete Audit Trail Logging",
      ]}
    />
  );
}
