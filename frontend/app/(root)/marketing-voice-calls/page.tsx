"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Phone, Users, BarChart3, Zap, Clock, Shield } from "lucide-react";

export default function MarketingVoiceCalls() {
  return (
    <ProductDetailTemplate
      productName="Marketing Voice Calls"
      productSubtitle="Voice Marketing Campaigns"
      description="Automated voice marketing system for promotional campaigns, product launches, and customer outreach."
      icon={Phone}
      overviewTitle="Voice Marketing Campaigns"
      overviewText="Reach customers with automated voice messages for promotions, product launches, and engagement campaigns."
      highlights={["Marketing calls", "Personalization", "Scheduling", "Analytics"]}
      features={[
        { icon: Phone, title: "Voice Marketing", description: "Send marketing voice messages" },
        { icon: Users, title: "Audience Targeting", description: "Target specific customer segments" },
        { icon: Clock, title: "Campaign Scheduling", description: "Schedule campaigns strategically" },
        { icon: Zap, title: "Voice Personalization", description: "Personalized voice content" },
        { icon: BarChart3, title: "Campaign Analytics", description: "Track campaign performance" },
        { icon: Shield, title: "Compliance", description: "DND and regulatory compliance" }
      ]}
      useCases={[
        { title: "Product Launch", description: "Announce new products to customers" },
        { title: "Special Offers", description: "Promote special offers and deals" },
        { title: "Lead Generation", description: "Generate leads with voice messages" },
        { title: "Brand Awareness", description: "Build brand awareness" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹2000/month", features: ["500 calls", "Basic templates", "Email support"] },
        { name: "Growth", price: "₹5000/month", features: ["5000 calls", "Advanced features", "24/7 support"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Unlimited calls", "Custom features", "Dedicated support"] }
      ]}
      ctaHeading="Launch Your Voice Campaign?"
      ctaText="Reach customers with effective voice marketing campaigns"
      technicalSpecs={[
        { label: "Connection Speed", value: "< 5 seconds average" },
        { label: "Call Duration", value: "Unlimited with recording" },
        { label: "Voice Quality", value: "Crystal clear HD voice" },
        { label: "Concurrent Calls", value: "10,000+ simultaneous" },
        { label: "API Rate Limit", value: "1,000 calls/minute" },
        { label: "Message Storage", value: "3 years retention" }
      ]}
      integrations={[
        { name: "CRM Systems", description: "Salesforce integration" },
        { name: "Email Services", description: "Follow-up email automation" },
        { name: "Analytics Tools", description: "Campaign analytics integration" },
        { name: "Contact Management", description: "List management and segmentation" },
        { name: "Call Recording", description: "Automatic call recording and storage" },
        { name: "Webhook Support", description: "Real-time callback events" }
      ]}
      roiBenefits={[
        {
          metric: "Completion Rate",
          improvement: "85% average",
          description: "Voice calls have high completion rates"
        },
        {
          metric: "Lead Generation",
          improvement: "40% higher",
          description: "Voice campaigns generate more leads"
        },
        {
          metric: "Campaign Cost",
          improvement: "50% savings",
          description: "Automated voice reduces per-call cost"
        },
        {
          metric: "Personalization Impact",
          improvement: "60% better",
          description: "Voice messages feel more personalized"
        }
      ]}
      comparisonData={[
        { feature: "Monthly Calls", basic: "500", standard: "5,000", premium: "50,000+" },
        { feature: "Voice Quality", basic: "Standard", standard: "HD Quality", premium: "Premium" },
        { feature: "Personalization", basic: "Basic", standard: "Advanced", premium: "AI-powered" },
        { feature: "Scheduling", basic: "Fixed", standard: "Flexible", premium: "Optimal time" },
        { feature: "Call Recording", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "Analytics", basic: "Basic", standard: "Advanced", premium: "Real-time" },
        { feature: "API Access", basic: "✗", standard: "Limited", premium: "Unlimited" },
        { feature: "Support", basic: "Email", standard: "24/7", premium: "24/7 + Dedicated" }
      ]}
      securityCompliance={[
        "TCPA Compliance",
        "Call Recording Consent",
        "GDPR Data Protection",
        "Voice Data Encryption",
        "Secure API with OAuth",
        "No Spam Policy",
        "Opt-in Verification",
        "Regular Security Audits",
        "Backup Systems",
        "Incident Response Plan"
      ]}
    />
  );
}
