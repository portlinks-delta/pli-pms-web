"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Globe, Zap, Shield, Users, BarChart3, Clock } from "lucide-react";

export default function WebApplicationDevelopment() {
  return (
    <ProductDetailTemplate
      productName="Web Application Development"
      productSubtitle="Custom Web Solutions"
      description="Full-stack web application development with modern frameworks, scalable architecture, and responsive design."
      icon={Globe}
      overviewTitle="Build Your Web Application"
      overviewText="We develop scalable, secure, and responsive web applications using cutting-edge technologies and industry best practices."
      highlights={[
        "Responsive design",
        "Scalable architecture",
        "Database design",
        "API development",
      ]}
      features={[
        {
          icon: Globe,
          title: "Full Stack Development",
          description: "Frontend and backend development",
        },
        {
          icon: Zap,
          title: "Performance Optimization",
          description: "Fast loading and optimal performance",
        },
        {
          icon: Shield,
          title: "Security",
          description: "SSL, authentication, and data protection",
        },
        {
          icon: Users,
          title: "User Interface",
          description: "Beautiful and intuitive UI design",
        },
        {
          icon: BarChart3,
          title: "Analytics",
          description: "User behavior and performance tracking",
        },
        {
          icon: Clock,
          title: "Maintenance",
          description: "Ongoing support and hosting",
        },
      ]}
      useCases={[
        {
          title: "SaaS Platform",
          description: "Build subscription-based web platforms",
        },
        { title: "E-Commerce", description: "Online shopping platforms" },
        {
          title: "CRM System",
          description: "Customer relationship management systems",
        },
        {
          title: "Management System",
          description: "Business management web applications",
        },
      ]}
      pricingPlans={[
        {
          name: "Startup",
          price: "₹2,50,000",
          features: [
            "Simple application",
            "Basic features",
            "3 months support",
          ],
        },
        {
          name: "Growth",
          price: "₹5,00,000",
          features: [
            "Complex application",
            "Advanced features",
            "6 months support",
            "Hosting",
          ],
          highlight: true,
        },
        {
          name: "Enterprise",
          price: "Custom",
          features: [
            "Full enterprise platform",
            "1 year support",
            "Dedicated team",
          ],
        },
      ]}
      ctaHeading="Start Your Web Application Project?"
      ctaText="Schedule a consultation and discuss your web development requirements"
      technicalSpecs={[
        { label: "Frontend Stack", value: "React, Vue, Angular, Next.js" },
        { label: "Backend Stack", value: "Node.js, Python, Java, Go" },
        { label: "Database", value: "PostgreSQL, MongoDB, Redis" },
        { label: "Deployment", value: "AWS, Azure, Google Cloud, Docker" },
        { label: "Development Cycle", value: "6-18 months typical" },
        { label: "Team Size", value: "3-12 developers per project" },
      ]}
      integrations={[
        {
          name: "Payment Gateways",
          description: "Stripe, PayPal, Razorpay integration",
        },
        {
          name: "Cloud Services",
          description: "AWS, Azure, GCP infrastructure",
        },
        {
          name: "Analytics Platforms",
          description: "Google Analytics, Mixpanel",
        },
        {
          name: "Email Services",
          description: "SendGrid, Mailgun integration",
        },
        { name: "Authentication", description: "OAuth, JWT, Okta support" },
        {
          name: "APIs & Webhooks",
          description: "Custom API and webhook development",
        },
      ]}
      roiBenefits={[
        {
          metric: "Time to Market",
          improvement: "35% faster",
          description: "Agile development methodology accelerates launch",
        },
        {
          metric: "Scalability",
          improvement: "Unlimited growth",
          description: "Cloud-based architecture scales with demand",
        },
        {
          metric: "Performance",
          improvement: "99.99% uptime",
          description: "Enterprise-grade infrastructure ensures reliability",
        },
        {
          metric: "Development Cost",
          improvement: "Optimized",
          description:
            "Fixed scope contracts and agile methodology control costs",
        },
      ]}
      comparisonData={[
        {
          feature: "Complexity",
          basic: "Simple CRUD",
          standard: "Moderate",
          premium: "Complex",
        },
        {
          feature: "Development Time",
          basic: "3-6 months",
          standard: "6-12 months",
          premium: "12+ months",
        },
        {
          feature: "Features",
          basic: "Basic",
          standard: "Advanced",
          premium: "Enterprise",
        },
        {
          feature: "Scalability",
          basic: "Single server",
          standard: "Cloud ready",
          premium: "Auto-scaling",
        },
        {
          feature: "Post-Launch Support",
          basic: "3 months",
          standard: "6 months",
          premium: "12 months",
        },
        {
          feature: "Team Dedicated",
          basic: "Shared",
          standard: "Shared",
          premium: "Dedicated",
        },
        {
          feature: "Source Code Ownership",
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
      ]}
      securityCompliance={[
        "OWASP Top 10 Prevention",
        "SSL/TLS Encryption",
        "Data Protection (GDPR)",
        "Authentication & Authorization",
        "SQL Injection Prevention",
        "XSS Protection",
        "CSRF Tokens",
        "Regular Security Audits",
        "Penetration Testing",
        "Incident Response Plan",
      ]}
    />
  );
}
