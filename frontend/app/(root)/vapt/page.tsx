"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Shield, AlertCircle, BarChart3, FileText, Users, Clock } from "lucide-react";

export default function VAPT() {
  return (
    <ProductDetailTemplate
      productName="VAPT - Vulnerability Assessment & Penetration Testing"
      productSubtitle="Security Vulnerability Testing"
      description="Comprehensive vulnerability assessment and penetration testing to identify and remediate security weaknesses in your systems."
      icon={Shield}
      overviewTitle="Secure Your Systems"
      overviewText="Protect your infrastructure with comprehensive vulnerability assessments and controlled penetration tests to identify and fix security risks."
      highlights={["Web app testing", "Network testing", "Infrastructure assessment", "Compliance reporting"]}
      features={[
        { icon: Shield, title: "Vulnerability Scanning", description: "Automated vulnerability identification" },
        { icon: AlertCircle, title: "Penetration Testing", description: "Controlled security testing" },
        { icon: FileText, title: "Detailed Reports", description: "Comprehensive security reports" },
        { icon: BarChart3, title: "Risk Assessment", description: "Risk prioritization and analysis" },
        { icon: Users, title: "Remediation Support", description: "Guidance on security fixes" },
        { icon: Clock, title: "Compliance", description: "Compliance with security standards" }
      ]}
      useCases={[
        { title: "Enterprise Security", description: "Secure enterprise infrastructure" },
        { title: "Compliance Requirements", description: "Meet compliance and regulatory requirements" },
        { title: "E-Commerce Security", description: "Secure payment processing systems" },
        { title: "Cloud Security", description: "Cloud infrastructure security" }
      ]}
      pricingPlans={[
        { name: "Basic Assessment", price: "₹1,00,000", features: ["Basic scanning", "Web app testing", "Report provided"] },
        { name: "Professional", price: "₹2,00,000", features: ["Full VAPT", "Network testing", "Remediation support"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Comprehensive security", "Ongoing monitoring", "1 year support"] }
      ]}
      ctaHeading="Strengthen Your Security?"
      ctaText="Schedule a security assessment and identify vulnerabilities before attackers do"
      technicalSpecs={[
        { label: "Testing Scope", value: "Web, Network, Mobile, Cloud" },
        { label: "Assessment Type", value: "White-box, Black-box, Gray-box" },
        { label: "Tools Used", value: "Burp Suite, Nessus, Metasploit" },
        { label: "Report Turnaround", value: "7-14 days" },
        { label: "Team Certifications", value: "CEH, OSCP, GPEN" },
        { label: "Re-testing", value: "30-90 days post-remediation" }
      ]}
      integrations={[
        { name: "Vulnerability Scanning", description: "Automated vulnerability detection" },
        { name: "Penetration Testing", description: "Manual security testing" },
        { name: "Code Review", description: "Source code security analysis" },
        { name: "Infrastructure Assessment", description: "Network and server testing" },
        { name: "Remediation Guidance", description: "Fix recommendations" },
        { name: "Compliance Reporting", description: "Audit-ready reports" }
      ]}
      roiBenefits={[
        {
          metric: "Security Risk",
          improvement: "80% reduction",
          description: "Identified vulnerabilities can be fixed before exploitation"
        },
        {
          metric: "Breach Prevention",
          improvement: "Critical importance",
          description: "Proactive testing prevents costly breaches"
        },
        {
          metric: "Compliance Achievement",
          improvement: "100% support",
          description: "VAPT reports help meet compliance requirements"
        },
        {
          metric: "Stakeholder Confidence",
          improvement: "Significantly improved",
          description: "Demonstrated security commitment builds trust"
        }
      ]}
      comparisonData={[
        { feature: "Assessment Scope", basic: "Basic", standard: "Full", premium: "Comprehensive" },
        { feature: "Web Application", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "Network Testing", basic: "Basic", standard: "Full", premium: "Full" },
        { feature: "Report Detail", basic: "Summary", standard: "Comprehensive", premium: "Executive + Technical" },
        { feature: "Remediation Support", basic: "Limited", standard: "Full guidance", premium: "Full + Re-testing" },
        { feature: "Retesting", basic: "✗", standard: "✗", premium: "✓" },
        { feature: "Compliance Mapping", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "Cost", basic: "₹1,00K", standard: "₹2,00K", premium: "Custom" }
      ]}
      securityCompliance={[
        "OWASP Testing Guide",
        "NIST Guidelines",
        "ISO 27001 Standards",
        "PCI DSS Requirements",
        "HIPAA Compliance",
        "SOC 2 Benchmarks",
        "Certifications (CEH, OSCP)",
        "Ethical Hacking Standards",
        "NDA & Confidentiality",
        "Professional Liability Insurance"
      ]}
    />
  );
}
