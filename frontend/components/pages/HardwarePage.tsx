"use client";
import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Cpu,
  Radio,
  Camera,
  Smartphone,
  Zap,
  ChevronDown,
  Shield,
  Database,
  Truck,
  BarChart3,
  AlertCircle,
  Bot,
  Package,
} from "lucide-react";

export default function HardwarePage() {
  const [hardwareVisible, setHardwareVisible] = useState(false);
  const hardwareRef = useRef(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    "tracking-communication",
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHardwareVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );

    if (hardwareRef.current) {
      observer.observe(hardwareRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const hardwareSolutions = [
    {
      id: "tracking-communication",
      category: "Tracking & Communication",
      icon: Radio,
      color: "brand",
      description:
        "Advanced GPS and communication devices for real-time tracking and connectivity",
      items: [
        {
          title: "GPS Devices - Non-AIS",
          description:
            "Standard GPS tracking devices for general fleet and asset monitoring",
          subItems: [],
        },
        {
          title: "GPS Devices - AIS140",
          description:
            "Government-certified AIS140 compliant GPS devices for commercial vehicles",
          subItems: [],
        },
      ],
    },
    {
      id: "security-surveillance",
      category: "Security & Surveillance",
      icon: Camera,
      color: "cyber",
      description: "Comprehensive security and surveillance hardware solutions",
      items: [
        {
          title: "CCTV Systems",
          description:
            "Professional-grade surveillance cameras and recording systems",
          subItems: [],
        },
        {
          title: "Display Units",
          description:
            "High-resolution displays for monitoring and control centers",
          subItems: [],
        },
        {
          title: "UPS Solutions",
          description:
            "Uninterruptible power supply systems for critical infrastructure",
          subItems: [],
        },
        {
          title: "Boom Barriers",
          description:
            "Automated access control barriers for parking and facility management",
          subItems: [],
        },
      ],
    },
    {
      id: "computing-hardware",
      category: "Computing Hardware",
      icon: Cpu,
      color: "tech",
      description:
        "High-performance computing devices for enterprise applications",
      items: [
        {
          title: "CPU / Desktop",
          description:
            "Powerful desktop computers for office and industrial use",
          subItems: [],
        },
        {
          title: "Laptop",
          description:
            "Portable computing solutions with rugged and enterprise options",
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
                hardwareVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
            >
              <div className="inline-flex items-center bg-gradient-to-r from-brand-500/40 to-tech-500/40 text-white text-sm font-medium px-4 py-2 rounded-full mb-6 border border-brand-400/30 backdrop-blur-md shadow-lg shadow-brand-500/20">
                <Package className="w-4 h-4 mr-2 animate-pulse" />
                Hardware Solutions Portfolio
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
                Rugged &{" "}
                <span className="text-cyan-300 font-extrabold">
                  Reliable Hardware
                </span>
              </h1>
              <p className="text-xl text-gray-100 mb-8 leading-relaxed drop-shadow-md font-medium max-w-3xl mx-auto">
                Enterprise-grade hardware solutions built for durability,
                security, and seamless integration with your operations. From
                GPS tracking to surveillance systems, we deliver certified
                devices for demanding environments.
              </p>
              <button
                onClick={() => {
                  if ((window as any).triggerInquiryModal) {
                    (window as any).triggerInquiryModal();
                  }
                }}
                className="inline-block bg-white text-brand-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 hover:shadow-lg"
              >
                Request Hardware Demo
              </button>
            </div>
          </div>
        </section>

        {/* Hardware Catalog */}
        <section ref={hardwareRef} className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-enterprise-900 mb-6">
                Product Categories
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Click on any category to explore our complete hardware offerings
                and specifications
              </p>
            </div>

            <div className="space-y-6">
              {hardwareSolutions.map((solution, index) => {
                const Icon = solution.icon;
                const isExpanded = expandedCategory === solution.id;

                return (
                  <div
                    key={solution.id}
                    className={`transition-all duration-1000 ${
                      hardwareVisible
                        ? `opacity-100 animate-fade-in-up animate-delay-${(index + 1) * 100}`
                        : "opacity-0"
                    }`}
                  >
                    <div
                      onClick={() =>
                        setExpandedCategory(isExpanded ? null : solution.id)
                      }
                      className="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-brand-300 cursor-pointer transition-all duration-300 py-4 hover:shadow-xl hover:-translate-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-14 h-14 bg-${solution.color}-100 rounded-xl flex items-center justify-center transition-all duration-300 ${isExpanded ? `bg-${solution.color}-500` : ""}`}
                          >
                            <Icon
                              className={`w-7 h-7 transition-colors duration-300 ${isExpanded ? `text-white` : `text-${solution.color}-600`}`}
                            />
                          </div>
                          <div className="text-left">
                            <h3 className="text-2xl font-bold text-enterprise-900 mb-2">
                              {solution.category}
                            </h3>
                            <p className="text-enterprise-600">
                              {solution.description}
                            </p>
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-6 h-6 text-enterprise-600 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                        />
                      </div>

                      {/* Expandable Products Grid */}
                      {isExpanded && (
                        <div className="mt-8 pt-8 border-t border-gray-200 animate-fade-in-up">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {solution.items.map((item, itemIndex) => (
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
                                            (subItem: any, subIndex) => (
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
                Why Choose Our Hardware?
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Industry-certified devices designed for reliability, durability,
                and seamless integration
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: Shield,
                  title: "Certified & Compliant",
                  description:
                    "AIS140 and government-certified hardware meeting all regulatory requirements",
                },
                {
                  icon: Database,
                  title: "Real-Time Connectivity",
                  description:
                    "Seamless data sync with cloud and on-premise systems via APIs",
                },
                {
                  icon: Zap,
                  title: "High Performance",
                  description:
                    "Industrial-grade components engineered for demanding environments",
                },
                {
                  icon: Truck,
                  title: "Easy Integration",
                  description:
                    "Plug-and-play deployment with existing software and systems",
                },
                {
                  icon: BarChart3,
                  title: "Proven Reliability",
                  description:
                    "Trusted by enterprises with 99.9% uptime track record",
                },
                {
                  icon: AlertCircle,
                  title: "24/7 Support",
                  description:
                    "Dedicated technical support and rapid response for critical issues",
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
                        <CardTitle className="text-lg">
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
              Ready to Deploy Enterprise-Grade Hardware?
            </h2>
            <p className="text-xl text-gray-100 mb-8 max-w-2xl mx-auto">
              Schedule a demo with our hardware specialists to explore solutions
              for your operations
            </p>
            <button
              onClick={() => {
                if ((window as any).triggerInquiryModal) {
                  (window as any).triggerInquiryModal();
                }
              }}
              className="inline-block bg-white text-brand-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 hover:shadow-lg"
            >
              Request a Demo
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
