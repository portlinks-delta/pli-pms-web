"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Smartphone, Zap, Users, BarChart3, Shield, Clock } from "lucide-react";

export default function MobileAppDevelopment() {
  return (
    <ProductDetailTemplate
      productName="Mobile App Development"
      productSubtitle="Custom iOS & Android Solutions"
      description="Professional mobile app development for iOS, Android, and cross-platform solutions with native and hybrid development."
      icon={Smartphone}
      overviewTitle="Build Your Mobile App"
      overviewText="From concept to deployment, we develop high-performance mobile applications tailored to your business needs using latest technologies and best practices."
      highlights={[
        "iOS development",
        "Android development",
        "Cross-platform apps",
        "App store deployment",
      ]}
      features={[
        {
          icon: Smartphone,
          title: "Native Development",
          description: "Native iOS and Android development",
        },
        {
          icon: Zap,
          title: "Fast Performance",
          description: "Optimized for speed and performance",
        },
        {
          icon: Shield,
          title: "Security",
          description: "Enterprise-grade security implementation",
        },
        {
          icon: Users,
          title: "User Experience",
          description: "Intuitive and user-friendly design",
        },
        {
          icon: BarChart3,
          title: "Analytics",
          description: "Built-in analytics and tracking",
        },
        {
          icon: Clock,
          title: "Maintenance",
          description: "Ongoing support and updates",
        },
      ]}
      useCases={[
        {
          title: "E-Commerce App",
          description: "Build your online shopping mobile app",
        },
        {
          title: "Enterprise App",
          description: "Internal enterprise mobile applications",
        },
        {
          title: "Social App",
          description: "Community and social networking apps",
        },
        {
          title: "SaaS App",
          description: "Software-as-a-service mobile solutions",
        },
      ]}
      pricingPlans={[
        {
          name: "Basic",
          price: "₹2,00,000",
          features: ["Single platform", "Basic features", "3 months support"],
        },
        {
          name: "Professional",
          price: "₹4,00,000",
          features: [
            "Both platforms",
            "Advanced features",
            "6 months support",
            "Analytics",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Full custom development",
            "1 year support",
            "Dedicated team",
          ],
        },
      ]}
      ctaHeading="Ready to Develop Your App?"
      ctaText="Schedule a consultation and discuss your mobile app requirements with our developers"
      technicalSpecs={[
        {
          label: "Development Platforms",
          value: "Swift, Kotlin, React Native, Flutter",
        },
        { label: "Target Platforms", value: "iOS 13+, Android 8+" },
        { label: "Development Cycle", value: "4-12 months typical" },
        { label: "Team Size", value: "2-8 developers per project" },
        { label: "Code Repository", value: "GitHub/GitLab access" },
        { label: "Release Management", value: "App Store & Google Play" },
      ]}
      integrations={[
        { name: "Backend APIs", description: "RESTful and GraphQL APIs" },
        { name: "Payment Gateways", description: "Stripe, PayPal, Razorpay" },
        { name: "Cloud Services", description: "AWS, Firebase, Azure" },
        { name: "Analytics", description: "Firebase, Mixpanel analytics" },
        { name: "Push Notifications", description: "APNs and FCM integration" },
        { name: "Social Media", description: "Facebook, Google Sign-in" },
      ]}
      roiBenefits={[
        {
          metric: "Time to Market",
          improvement: "40% faster",
          description: "Proven development methodology accelerates launch",
        },
        {
          metric: "Performance",
          improvement: "60% better",
          description: "Native apps deliver superior performance",
        },
        {
          metric: "User Satisfaction",
          improvement: "4.8/5 rating",
          description: "Optimized UX improves user retention",
        },
        {
          metric: "Development Cost",
          improvement: "Optimized",
          description: "Cross-platform options reduce overall cost",
        },
      ]}
      comparisonData={[
        {
          feature: "Platform Support",
          basic: "One platform",
          standard: "Both platforms",
          premium: "Web + Mobile",
        },
        {
          feature: "Complexity",
          basic: "Simple",
          standard: "Moderate",
          premium: "Complex",
        },
        {
          feature: "Development Time",
          basic: "2-4 months",
          standard: "4-8 months",
          premium: "8+ months",
        },
        {
          feature: "Post-Launch Support",
          basic: "3 months",
          standard: "6 months",
          premium: "12 months",
        },
        {
          feature: "Source Code",
          basic: "Shared",
          standard: "Your IP",
          premium: "Your IP + Rights",
        },
        {
          feature: "Customization",
          basic: "Limited",
          standard: "Moderate",
          premium: "Unlimited",
        },
        {
          feature: "Dedicated Team",
          basic: "Shared",
          standard: "Shared",
          premium: "Dedicated",
        },
        {
          feature: "Maintenance",
          basic: "Pay-per-issue",
          standard: "Maintenance Plan",
          premium: "Dedicated",
        },
      ]}
      securityCompliance={[
        "OWASP Security Standards",
        "App Store Guidelines",
        "Data Encryption (AES-256)",
        "Secure API Integration",
        "Regular Security Testing",
        "Penetration Testing",
        "GDPR Compliance",
        "User Data Privacy",
        "Secure Authentication",
        "Regular Updates & Patches",
      ]}
    />
  );
}
