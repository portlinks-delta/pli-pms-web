"use client";
import ProductDetailTemplate from "@/components/ProductDetailTemplate";
import { Zap, Users, BarChart3, Clock, FileText, DollarSign } from "lucide-react";

export default function EventTicketing() {
  return (
    <ProductDetailTemplate
      productName="Events by Portlinks India"
      productSubtitle="Event Management & Ticketing"
      description="Complete event management and digital ticketing platform for managing events, ticket sales, and attendee tracking."
      icon={Zap}
      overviewTitle="Complete Event Management"
      overviewText="Manage events end-to-end with online ticketing, real-time capacity tracking, mobile check-in, and comprehensive analytics."
      highlights={["Online ticketing", "Mobile check-in", "Real-time analytics", "Payment integration"]}
      features={[
        { icon: Clock, title: "Event Scheduling", description: "Create and manage events easily" },
        { icon: DollarSign, title: "Ticket Sales", description: "Online ticket sales with multiple pricing" },
        { icon: Users, title: "Attendee Management", description: "Track attendees and registrations" },
        { icon: Zap, title: "Mobile Check-in", description: "QR code based mobile check-in" },
        { icon: BarChart3, title: "Analytics", description: "Event analytics and reports" },
        { icon: FileText, title: "Marketing Tools", description: "Built-in email and promotion tools" }
      ]}
      useCases={[
        { title: "Corporate Events", description: "Manage corporate conferences and meetings" },
        { title: "Cultural Events", description: "Music festivals and cultural events" },
        { title: "Sports Events", description: "Sports tournaments and matches" },
        { title: "Webinars", description: "Virtual and hybrid webinars" }
      ]}
      pricingPlans={[
        { name: "Starter", price: "₹50,000", features: ["Up to 1000 attendees", "Basic features", "Email support"] },
        { name: "Professional", price: "₹1,00,000", features: ["Up to 10000 attendees", "Advanced features", "24/7 support", "Marketing tools"], highlight: true },
        { name: "Enterprise", price: "Custom", features: ["Unlimited attendees", "Custom features", "Dedicated support"] }
      ]}
      ctaHeading="Create Your Next Event?"
      ctaText="Schedule a demo and learn how to manage events efficiently with ticketing"
      technicalSpecs={[
        { label: "Platform", value: "Cloud-based SaaS" },
        { label: "Database", value: "PostgreSQL with 99.99% uptime" },
        { label: "Concurrent Users", value: "100,000+" },
        { label: "Ticket Processing", value: "1,000 tickets/second" },
        { label: "Mobile App", value: "iOS & Android native apps" },
        { label: "API Rate Limit", value: "5,000 requests/hour" }
      ]}
      integrations={[
        { name: "Payment Gateways", description: "Razorpay, Paytm, PayPal integration" },
        { name: "Email Service", description: "Mailgun for transactional emails" },
        { name: "SMS Gateway", description: "Real-time SMS notifications" },
        { name: "Google Analytics", description: "Event tracking and analytics" },
        { name: "CRM Systems", description: "Sync attendee data to CRM" },
        { name: "Social Media", description: "Facebook and Instagram event promotion" }
      ]}
      roiBenefits={[
        {
          metric: "Ticket Sales Revenue",
          improvement: "35% increase",
          description: "Multi-channel sales through web, mobile, and integrations"
        },
        {
          metric: "Administrative Time",
          improvement: "80% reduction",
          description: "Automated check-in, payment processing, and reporting"
        },
        {
          metric: "Customer Experience",
          improvement: "4.5/5 stars",
          description: "Seamless ticketing experience with instant confirmations"
        },
        {
          metric: "Fraud Prevention",
          improvement: "99.9% secure",
          description: "QR code validation and digital security features"
        }
      ]}
      comparisonData={[
        { feature: "Ticket Sales", basic: "Manual", standard: "Automated", premium: "AI-optimized" },
        { feature: "Attendee Capacity", basic: "1,000", standard: "10,000", premium: "Unlimited" },
        { feature: "Payment Processing", basic: "✗", standard: "✓", premium: "✓" },
        { feature: "Mobile Check-in", basic: "Web only", standard: "App", premium: "App + Web" },
        { feature: "Analytics", basic: "Basic", standard: "Advanced", premium: "Real-time" },
        { feature: "Marketing Tools", basic: "✗", standard: "Email only", premium: "Multi-channel" },
        { feature: "API Access", basic: "✗", standard: "✗", premium: "✓" },
        { feature: "Support", basic: "Email", standard: "24/7", premium: "Dedicated" }
      ]}
      securityCompliance={[
        "PCI DSS Compliance for payments",
        "GDPR Data Protection",
        "ISO 27001 Security Standards",
        "AES-256 Encryption",
        "Secure QR Code Generation",
        "Two-Factor Authentication",
        "Regular Security Audits",
        "SSL/TLS Data Transmission",
        "Fraud Detection System",
        "Compliance with Event Regulations"
      ]}
    />
  );
}
