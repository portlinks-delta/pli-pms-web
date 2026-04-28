"use client";

import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import {
  Users,
  FileText,
  Clock,
  Zap,
  BookOpen,
  DollarSign,
} from "lucide-react";

export default function SchoolManagement() {
  return (
    <ProductDetailTemplate
      productName="SchoolX – School Management Suite"
      productSubtitle="Educational Institution Management"
      description="Complete school management system covering admissions, attendance, academics, and finance for educational institutions."
      icon={BookOpen}
      overviewTitle="Comprehensive School Management"
      overviewText="Manage all aspects of your school including student admissions, academic records, attendance, assessment, and financial operations."
      highlights={[
        "Student management",
        "Academic tracking",
        "Attendance system",
        "Financial management",
      ]}
      features={[
        {
          icon: Users,
          title: "Student Management",
          description: "Complete student lifecycle management",
        },
        {
          icon: Clock,
          title: "Attendance Tracking",
          description: "Automated attendance and leave management",
        },
        {
          icon: BookOpen,
          title: "Academic Management",
          description: "Timetable, exams, and results management",
        },
        {
          icon: FileText,
          title: "Reports & Analysis",
          description: "Generate comprehensive academic reports",
        },
        {
          icon: DollarSign,
          title: "Fee Management",
          description: "Student fee collection and accounting",
        },
        {
          icon: Zap,
          title: "Parent Portal",
          description: "Real-time updates to parents and guardians",
        },
      ]}
      useCases={[
        {
          title: "K-12 Schools",
          description: "Manage K-12 educational institutions",
        },
        {
          title: "Higher Education",
          description: "University and college management",
        },
        {
          title: "Online Coaching",
          description: "Manage coaching classes and tutoring",
        },
        {
          title: "Skill Centers",
          description: "Vocational and skill training centers",
        },
      ]}
      pricingPlans={[
        {
          name: "Starter",
          price: "₹60,000",
          features: ["Up to 500 students", "Basic reporting", "Email support"],
        },
        {
          name: "Professional",
          price: "₹1,20,000",
          features: [
            "Up to 5000 students",
            "Advanced analytics",
            "24/7 support",
            "Parent portal",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Unlimited students",
            "Custom workflows",
            "Dedicated support",
          ],
        },
      ]}
      ctaHeading="Streamline Your School Operations?"
      ctaText="Schedule a demo and see how SchoolX improves educational administration"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with 99.99% uptime" },
        { label: "Students", value: "Unlimited capacity" },
        { label: "Concurrent Users", value: "1,000+ simultaneous" },
        { label: "Mobile App", value: "iOS & Android native apps" },
        { label: "Storage", value: "Unlimited documents" },
      ]}
      integrations={[
        {
          name: "Parent Portal",
          description: "Real-time parent communication",
        },
        {
          name: "Student Mobile App",
          description: "Native mobile app for students",
        },
        {
          name: "Accounting Software",
          description: "Fee management and accounting",
        },
        {
          name: "Email Systems",
          description: "Automated notifications to parents",
        },
        { name: "SMS Gateway", description: "SMS alerts and reminders" },
        {
          name: "Analytics Platform",
          description: "Academic performance analysis",
        },
      ]}
      roiBenefits={[
        {
          metric: "Administrative Time",
          improvement: "70% reduction",
          description: "Automated attendance and report generation",
        },
        {
          metric: "Fee Collection",
          improvement: "85% improvement",
          description: "Online payment reduces collection delays",
        },
        {
          metric: "Student Performance",
          improvement: "20% better results",
          description: "Better tracking enables early intervention",
        },
        {
          metric: "Parent Satisfaction",
          improvement: "4.8/5 rating",
          description: "Real-time communication with parents",
        },
      ]}
      comparisonData={[
        {
          feature: "Student Capacity",
          basic: "500",
          standard: "5,000",
          premium: "Unlimited",
        },
        {
          feature: "Attendance Tracking",
          basic: "Manual",
          standard: "Automated",
          premium: "Biometric",
        },
        { feature: "Parent Portal", basic: "✗", standard: "✓", premium: "✓" },
        {
          feature: "Fee Management",
          basic: "Manual",
          standard: "Automated",
          premium: "Full",
        },
        {
          feature: "Academic Tracking",
          basic: "Basic",
          standard: "Advanced",
          premium: "Predictive",
        },
        {
          feature: "Mobile App",
          basic: "✗",
          standard: "Basic",
          premium: "Full",
        },
        {
          feature: "Analytics",
          basic: "Basic",
          standard: "Advanced",
          premium: "AI-powered",
        },
        {
          feature: "Support",
          basic: "Email",
          standard: "24/7",
          premium: "24/7 + Dedicated",
        },
      ]}
      securityCompliance={[
        "FERPA Compliance (Student Privacy)",
        "ISO 27001 Information Security",
        "GDPR Data Protection",
        "AES-256 Encryption",
        "Student Data Privacy",
        "Parent Data Protection",
        "Regular Security Audits",
        "Complete Audit Trails",
        "Automated Backup Systems",
        "Incident Response Plan",
      ]}
    />
  );
}
