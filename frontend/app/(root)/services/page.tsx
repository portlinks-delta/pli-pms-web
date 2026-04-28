"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Briefcase,
  Globe,
  Cloud,
  ChevronDown,
  Lock,
  Code,
  Radio,
  Users,
  BarChart3,
} from "lucide-react";

export default function Services() {
  const [servicesVisible, setServicesVisible] = useState(false);
  const servicesRef = useRef(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    "custom-development",
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setServicesVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );

    if (servicesRef.current) {
      observer.observe(servicesRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const services = [
    {
      id: "custom-development",
      category: "Custom Development Services",
      icon: Code,
      color: "brand",
      description:
        "Bespoke mobile, web and desktop applications tailored to your workflows",
      items: [
        {
          title: "Mobile App Development",
          description:
            "Native and cross-platform apps with offline capabilities",
          subItems: [],
        },
        {
          title: "Web Application Development",
          description:
            "Responsive web apps with modern frameworks and real-time features",
          subItems: [],
        },
        {
          title: "Desktop Software Development",
          description: "Windows, Mac, and Linux desktop applications",
          subItems: [],
        },
        {
          title: "Custom ERP Development",
          description:
            "Enterprise resource planning systems built for your business",
          subItems: [],
        },
        {
          title: "Turnkey End-to-End IT Projects",
          description: "Complete solution delivery from concept to deployment",
          subItems: [],
        },
      ],
    },
    {
      id: "security-compliance",
      category: "Security & Compliance",
      icon: Lock,
      color: "cyber",
      description: "Enterprise-grade security and compliance services",
      items: [
        {
          title: "VAPT (Vulnerability Assessment & Penetration Testing)",
          description: "Identify and remediate security vulnerabilities",
          subItems: [],
        },
        {
          title: "MDM & Laptop Device Management",
          description:
            "Samsung Knox Partner - Secure device management solutions",
          subItems: [],
        },
        {
          title: "KNOXX Enterprise Mobility Solutions",
          description:
            "Comprehensive enterprise mobility and security platform",
          subItems: [],
        },
      ],
    },
    {
      id: "cloud-hosting",
      category: "Cloud, Server & Hosting",
      icon: Cloud,
      color: "tech",
      description: "Scalable cloud infrastructure and hosting solutions",
      items: [
        {
          title: "Managed VPS",
          description: "Virtual private servers with 24/7 support",
          subItems: [],
        },
        {
          title: "Cloud Server (MeitY Certified)",
          description: "Government-certified cloud infrastructure",
          subItems: [],
        },
        {
          title: "On-Premise Server Setup",
          description: "Dedicated server infrastructure for your facility",
          subItems: [],
        },
        {
          title: "Non-MeitY Cloud Server",
          description: "Flexible cloud hosting for diverse requirements",
          subItems: [],
        },
        {
          title: "Professional Email Solutions",
          description: "Enterprise email hosting with security",
          subItems: [],
        },
        {
          title: "Domain Registration",
          description: "Register and manage your domain names",
          subItems: [],
        },
        {
          title: "Hosting Services",
          description: "Comprehensive web hosting solutions",
          subItems: [],
        },
      ],
    },
    {
      id: "communication-marketing",
      category: "Communication & Marketing Services",
      icon: Radio,
      color: "electric",
      description: "Integrated communication and marketing automation",
      items: [
        {
          title: "Voice Call Management",
          description: "Automated voice messaging and call routing",
          subItems: [],
        },
        {
          title: "Automatic Invitation Calls",
          description: "Bulk calling for events and notifications",
          subItems: [],
        },
        {
          title: "Marketing SMS",
          description: "Bulk SMS campaigns with real-time tracking",
          subItems: [],
        },
        {
          title: "Marketing Voice Calls",
          description: "Voice-based marketing and customer outreach",
          subItems: [],
        },
      ],
    },
    {
      id: "web-presence",
      category: "Web Presence Solutions",
      icon: Globe,
      color: "neon",
      description: "Complete website solutions for your digital presence",
      items: [
        {
          title: "Single Page Static Website",
          description: "Lightweight, fast-loading static websites",
          subItems: [],
        },
        {
          title: "Multi-Page Static Website",
          description: "Professional multi-page websites with SEO optimization",
          subItems: [],
        },
        {
          title: "Dynamic Website with Admin Panel",
          description: "Content management systems with administrative control",
          subItems: [],
        },
      ],
    },
    {
      id: "consultancy",
      category: "Consultancy & Support",
      icon: Users,
      color: "brand",
      description: "Expert guidance and ongoing technical support",
      items: [
        {
          title: "Technical Consultancy",
          description: "Strategic IT consulting and architecture planning",
          subItems: [],
        },
        {
          title: "Mitra – Your Technical Assistant",
          description: "Virtual IT support and helpdesk services",
          subItems: [],
        },
      ],
    },
  ];

  return (
    <div className="">
      <main>
        {/* Hero Section */}
        <section className="relative pt-24 pb-16 bg-gradient-to-br from-brand-400 via-brand-500 to-cyber-500 overflow-hidden">
          <div className="absolute inset-0 bg-circuit-pattern opacity-5"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={`text-center transition-all duration-1000 ${
                servicesVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
            >
              <div className="inline-flex items-center bg-gradient-to-r from-brand-500/40 to-tech-500/40 text-white text-sm font-medium px-4 py-2 rounded-full mb-6 border border-brand-400/30 backdrop-blur-md shadow-lg shadow-brand-500/20">
                <Briefcase className="w-4 h-4 mr-2 animate-pulse" />
                Custom Solutions & Services
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
                Smart, Practical &{" "}
                <span className="text-cyan-300 font-extrabold">
                  Customised Solutions
                </span>
              </h1>
              <p className="text-xl text-gray-100 mb-8 leading-relaxed drop-shadow-md font-medium max-w-3xl mx-auto">
                PLI provides cost-effective customised solutions based on your
                needs. We deliver tailored hardware (IoT) and software with
                modern mobile, web and desktop interfaces. Our team integrates
                systems with SAP, Tally and field devices to create unified,
                automated workflows.
              </p>
              <button
                onClick={() => {
                  if ((window as any).triggerInquiryModal) {
                    (window as any).triggerInquiryModal();
                  }
                }}
                className="inline-block bg-white text-brand-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 hover:shadow-lg"
              >
                Get a consultation
              </button>
            </div>
          </div>
        </section>

        {/* Services Catalog */}
        <section ref={servicesRef} className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-enterprise-900 mb-6">
                Service Categories
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Click on any service category to explore detailed offerings and
                capabilities
              </p>
            </div>

            <div className="space-y-6">
              {services.map((service, index) => {
                const Icon = service.icon;
                const isExpanded = expandedCategory === service.id;

                return (
                  <div
                    key={service.id}
                    className={`transition-all duration-1000 ${
                      servicesVisible
                        ? `opacity-100 animate-fade-in-up animate-delay-${(index + 1) * 100}`
                        : "opacity-0"
                    }`}
                  >
                    <div
                      onClick={() =>
                        setExpandedCategory(isExpanded ? null : service.id)
                      }
                      className="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-brand-300 cursor-pointer transition-all duration-300 py-4 hover:shadow-xl hover:-translate-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-14 h-14 bg-${service.color}-100 rounded-xl flex items-center justify-center transition-all duration-300 ${isExpanded ? `bg-${service.color}-500` : ""}`}
                          >
                            <Icon
                              className={`w-7 h-7 transition-colors duration-300 ${isExpanded ? `text-white` : `text-${service.color}-600`}`}
                            />
                          </div>
                          <div className="text-left">
                            <h3 className="text-2xl font-bold text-enterprise-900 mb-2">
                              {service.category}
                            </h3>
                            <p className="text-enterprise-600">
                              {service.description}
                            </p>
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-6 h-6 text-enterprise-600 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                        />
                      </div>

                      {/* Expandable Services Grid */}
                      {isExpanded && (
                        <div className="mt-8 pt-8 border-t border-gray-200 animate-fade-in-up">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {service.items.map((item, itemIndex) => (
                              <Card
                                key={itemIndex}
                                className="py-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                              >
                                <CardHeader>
                                  <CardTitle className="text-lg text-enterprise-900">
                                    {item.title}
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <p className="text-sm text-enterprise-600 mb-4">
                                    {item.description}
                                  </p>
                                  {item.subItems &&
                                    item.subItems.length > 0 && (
                                      <div className="space-y-2">
                                        <p className="text-xs font-semibold text-enterprise-800 uppercase">
                                          Variants:
                                        </p>
                                        <ul className="space-y-1">
                                          {item.subItems.map(
                                            (
                                              subItem: any,
                                              subIndex: number,
                                            ) => (
                                              <li
                                                key={subIndex}
                                                className="flex items-center text-xs text-enterprise-600"
                                              >
                                                <span className="w-1 h-1 bg-brand-500 rounded-full mr-2"></span>
                                                {subItem.name}
                                              </li>
                                            ),
                                          )}
                                        </ul>
                                      </div>
                                    )}
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-gradient-to-br from-brand-50 to-cyber-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-enterprise-900 mb-6">
                Why Choose Our Services?
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Comprehensive service delivery with expertise, reliability, and
                proven results
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: Code,
                  title: "Tailored Development",
                  description:
                    "Custom solutions built specifically for your business requirements",
                },
                {
                  icon: Lock,
                  title: "Security First",
                  description:
                    "Enterprise-grade security and compliance throughout all services",
                },
                {
                  icon: BarChart3,
                  title: "Measurable Results",
                  description:
                    "Track ROI with detailed analytics and performance metrics",
                },
                {
                  icon: Cloud,
                  title: "Scalable Infrastructure",
                  description:
                    "Grow your operations without worrying about technical limitations",
                },
                {
                  icon: Users,
                  title: "Expert Support",
                  description:
                    "Dedicated team available 24/7 for technical assistance",
                },
                {
                  icon: Radio,
                  title: "Multi-Channel Integration",
                  description:
                    "Seamless integration with SMS, voice, email and more",
                },
              ].map((feature, index) => {
                const FeatureIcon = feature.icon;
                return (
                  <Card
                    key={index}
                    className="py-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <CardHeader>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-brand-100 rounded-lg flex items-center justify-center">
                          <FeatureIcon className="w-6 h-6 text-brand-600" />
                        </div>
                        <CardTitle className="text-base">
                          {feature.title}
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-enterprise-600">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-brand-600 to-cyber-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Transform Your Operations?
            </h2>
            <p className="text-xl text-gray-100 mb-8 max-w-2xl mx-auto">
              Talk to our experts for a tailored plan and pilot program
            </p>
            <button
              onClick={() => {
                if ((window as any).triggerInquiryModal) {
                  (window as any).triggerInquiryModal();
                }
              }}
              className="inline-block bg-white text-brand-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 hover:shadow-lg"
            >
              Enquire Now
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
