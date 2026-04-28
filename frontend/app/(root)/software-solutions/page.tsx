"use client";
import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bot,
  Package,
  Building2,
  Briefcase,
  Smartphone,
  Zap,
  ChevronDown,
  Database,
  Shield,
  Users,
  Truck,
  BarChart3,
  AlertCircle,
} from "lucide-react";

export default function SoftwareSolutions() {
  const [solutionsVisible, setSolutionsVisible] = useState(false);
  const solutionsRef = useRef(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    "port-logistics",
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setSolutionsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );

    if (solutionsRef.current) {
      observer.observe(solutionsRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const solutions = [
    {
      id: "port-logistics",
      category: "Port & Logistics Solutions",
      icon: Package,
      color: "brand",
      description:
        "Comprehensive solutions for port operations and logistics management",
      items: [
        {
          title: "Port Operating System",
          description: "FASTag-Enabled PEP, GOS",
          subItems: [],
        },
        {
          title: "Port User/Shipping Solution",
          description: "Vessel Agent, Stevedore, CHA, I/E",
          subItems: [],
        },
        {
          title: "SEZ Import/Export Management",
          description: "Cloth/General cargo handling",
          subItems: [],
        },
        {
          title: "Importer ERP",
          description: "Dry, liquid, container, break",
          subItems: [],
        },
        {
          title: "Transport ERP",
          description: "Fleet and logistics management",
          subItems: [
            { name: "With Accounting" },
            { name: "Without Accounting" },
          ],
        },
        {
          title: "E-Commerce Spare Parts",
          description: "Online spare parts marketplace",
          subItems: [],
        },
        {
          title: "Visitor Management System",
          description: "Gate and facility access control",
          subItems: [],
        },
        {
          title: "Weighbridge Solutions",
          description: "Weight management and monitoring",
          subItems: [
            { name: "Manual Operator S/M" },
            { name: "Unmanned Weighbridge System" },
          ],
        },
      ],
    },
    {
      id: "manufacturing",
      category: "Manufacturing & Industry Solutions",
      icon: Building2,
      color: "cyber",
      description:
        "ERP solutions tailored for manufacturing and industrial operations",
      items: [
        {
          title: "Timber Plant ERP",
          description: "Wood processing and inventory management",
          subItems: [],
        },
        {
          title: "Manufacturing ERP",
          description: "Production planning and execution",
          subItems: [],
        },
        {
          title: "Sweet Shop ERP",
          description: "Production and sales for confectionery",
          subItems: [],
        },
        {
          title: "Repair Shop ERP",
          description: "Service and repair management",
          subItems: [],
        },
        {
          title: "Accounting ERP",
          description: "Industry-specific accounting solutions",
          subItems: [],
        },
      ],
    },
    {
      id: "enterprise",
      category: "Enterprise & Business Applications",
      icon: Briefcase,
      color: "tech",
      description:
        "Enterprise solutions for healthcare, education, and services",
      items: [
        {
          title: "Insurance ERP",
          description: "Policy and claims management",
          subItems: [
            { name: "General (Basic)" },
            { name: "General (Advanced)" },
            { name: "Life Insurance (Advanced)" },
          ],
        },
        {
          title: "SchoolX – School Management Suite",
          description: "Complete educational institution management",
          subItems: [],
        },
        {
          title: "Parking Management System",
          description: "Automated parking facility management",
          subItems: [],
        },
        {
          title: "Secure Messenger Platform",
          description: "Encrypted communication solution",
          subItems: [],
        },
        {
          title: "Hospital Management System",
          description: "Healthcare facility management",
          subItems: [
            { name: "Auto Billing with SAP Integration" },
            { name: "Proprietary Medicine Master with Realtime Pricing" },
          ],
        },
        {
          title: "Pharmacy Software",
          description: "Pharmacy operations and inventory",
          subItems: [],
        },
        {
          title: "Gas Delivery Software",
          description: "Gas distribution and logistics",
          subItems: [],
        },
      ],
    },
    {
      id: "eticket",
      category: "E-Ticketing Platform",
      icon: Smartphone,
      color: "electric",
      description: "Events by Portlinks India - Digital ticketing solution",
      items: [
        {
          title: "E-Ticketing Platform",
          description: "Complete event management and ticketing system",
          subItems: [],
        },
      ],
    },
    {
      id: "api",
      category: "API",
      icon: Zap,
      color: "neon",
      description: "RESTful APIs for seamless integration",
      items: [
        {
          title: "Integration APIs",
          description: "Connect your systems with our platform",
          subItems: [],
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white ">
      <main>
        {/* Hero Section */}
        <section className="relative pt-24 pb-16 bg-gradient-to-br from-brand-400 via-brand-500 to-cyber-500 overflow-hidden">
          <div className="absolute inset-0 bg-circuit-pattern opacity-5"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={`text-center transition-all duration-1000 ${
                solutionsVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
            >
              <div className="inline-flex items-center bg-gradient-to-r from-brand-500/40 to-tech-500/40 text-white text-sm font-medium px-4 py-2 rounded-full mb-6 border border-brand-400/30 backdrop-blur-md shadow-lg shadow-brand-500/20">
                <Package className="w-4 h-4 mr-2 animate-pulse" />
                Comprehensive Software Suite
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
                Software{" "}
                <span className="text-cyan-300 font-extrabold">Solutions</span>
              </h1>
              <p className="text-xl text-gray-100 mb-8 leading-relaxed drop-shadow-md font-medium max-w-3xl mx-auto">
                Explore our complete range of industry-leading software
                solutions designed to streamline your business operations and
                drive growth.
              </p>
            </div>
          </div>
        </section>

        {/* Solutions Catalog */}
        <section ref={solutionsRef} className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-enterprise-900 mb-6">
                Product Categories
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Click on any category to explore detailed product offerings and
                features
              </p>
            </div>

            <div className="space-y-6">
              {solutions.map((solution, index) => {
                const Icon = solution.icon;
                const isExpanded = expandedCategory === solution.id;

                return (
                  <div
                    key={solution.id}
                    className={`transition-all duration-1000 ${
                      solutionsVisible
                        ? `opacity-100 animate-fade-in-up animate-delay-${(index + 1) * 100}`
                        : "opacity-0"
                    }`}
                  >
                    <div
                      onClick={() =>
                        setExpandedCategory(isExpanded ? null : solution.id)
                      }
                      className="bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-brand-300 cursor-pointer transition-all duration-300 hover-lift"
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
                                className="hover-lift transition-all duration-300"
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
                                            (subItem, subIndex) => (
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
                Why Choose Our Solutions?
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Trusted by enterprises across industries for reliability,
                scalability, and innovation
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: Shield,
                  title: "Enterprise Security",
                  description: "ISO 27001 certified with end-to-end encryption",
                },
                {
                  icon: Database,
                  title: "Cloud-Based",
                  description: "Scalable infrastructure on Google Cloud",
                },
                {
                  icon: Zap,
                  title: "Real-Time Analytics",
                  description: "Instant insights with advanced reporting",
                },
                {
                  icon: Users,
                  title: "Multi-Tenant",
                  description: "Support for multiple users and roles",
                },
                {
                  icon: Truck,
                  title: "Easy Integration",
                  description: "APIs for seamless system integration",
                },
                {
                  icon: BarChart3,
                  title: "Proven ROI",
                  description: "40% efficiency improvement on average",
                },
              ].map((feature, index) => {
                const FeatureIcon = feature.icon;
                return (
                  <Card
                    key={index}
                    className="hover-lift px-3 py-4 transition-all duration-300"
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
              Ready to Transform Your Business?
            </h2>
            <p className="text-xl text-gray-100 mb-8 max-w-2xl mx-auto">
              Schedule a demo with our team to see how our solutions can
              streamline your operations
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
