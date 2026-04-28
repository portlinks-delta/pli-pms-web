"use client";
import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  TrendingUp,
  Shield,
  Zap,
  Users,
  BarChart3,
  Boxes,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function TimberPlantERP() {
  const [heroVisible, setHeroVisible] = useState(false);
  const heroRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHeroVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );

    if (heroRef.current) {
      observer.observe(heroRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const features = [
    {
      icon: Boxes,
      title: "Inventory Management",
      description:
        "Real-time tracking of timber stock, grades, and movement within the plant with automated alerts",
    },
    {
      icon: TrendingUp,
      title: "Production Planning",
      description:
        "Optimize production schedules and resource allocation for maximum efficiency",
    },
    {
      icon: Shield,
      title: "Quality Control",
      description:
        "Comprehensive quality management system with detailed inspection and grading capabilities",
    },
    {
      icon: Zap,
      title: "Processing Workflows",
      description:
        "Streamlined workflows for sawing, drying, and finishing operations",
    },
    {
      icon: Users,
      title: "Team Management",
      description:
        "Assign tasks, track performance, and manage workforce efficiently",
    },
    {
      icon: BarChart3,
      title: "Production Analytics",
      description:
        "Detailed reports on yield, efficiency, cost per unit, and production metrics",
    },
  ];

  const useCases = [
    {
      title: "Log Processing",
      description:
        "End-to-end management of incoming logs with quality assessment and storage optimization",
    },
    {
      title: "Sawmill Operations",
      description:
        "Monitor cutting operations, track saw efficiency, and optimize blade performance",
    },
    {
      title: "Drying Operations",
      description:
        "Control kiln operations, monitor moisture levels, and track drying schedules",
    },
    {
      title: "Sales & Dispatch",
      description:
        "Manage orders, track shipments, and maintain customer information with full traceability",
    },
  ];

  return (
    <div className="">
      <main>
        <section
          ref={heroRef}
          className="relative pt-24 pb-16 bg-gradient-to-br from-brand-400 via-brand-500 to-cyber-500 overflow-hidden"
        >
          <div className="absolute inset-0 bg-circuit-pattern opacity-5"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={`text-center transition-all duration-1000 ${
                heroVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
            >
              <div className="inline-flex items-center bg-gradient-to-r from-brand-500/40 to-tech-500/40 text-white text-sm font-medium px-4 py-2 rounded-full mb-6 border border-brand-400/30 backdrop-blur-md shadow-lg shadow-brand-500/20">
                <Building2 className="w-4 h-4 mr-2 animate-pulse" />
                Manufacturing Solution
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
                Timber Plant{" "}
                <span className="text-cyan-300 font-extrabold">ERP</span>
              </h1>
              <p className="text-xl text-gray-100 mb-8 leading-relaxed drop-shadow-md font-medium max-w-3xl mx-auto">
                Comprehensive enterprise resource planning solution for wood
                processing and timber manufacturing with inventory, production,
                and sales management.
              </p>
              <button
                onClick={() => {
                  if ((window as any).triggerInquiryModal) {
                    (window as any).triggerInquiryModal();
                  }
                }}
                className="inline-flex items-center gap-2 bg-white text-brand-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 hover:shadow-lg py-4 hover:shadow-xl hover:-translate-y-1"
              >
                Request Demo <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-bold text-enterprise-900 mb-6">
                  Optimize Timber Processing
                </h2>
                <p className="text-lg text-enterprise-600 mb-6 leading-relaxed">
                  Timber Plant ERP is specifically designed for wood processing
                  facilities, providing complete visibility and control over all
                  manufacturing operations from raw log intake to finished
                  product shipment.
                </p>
                <div className="space-y-4">
                  {[
                    "Log tracking & grading",
                    "Production scheduling",
                    "Quality management",
                    "Sales & dispatch",
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="w-6 h-6 text-brand-500 flex-shrink-0" />
                      <span className="text-enterprise-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gradient-to-br from-brand-50 to-cyber-50 rounded-2xl p-12 border-2 border-brand-100">
                <div className="space-y-6">
                  <div className="text-center p-8 bg-white rounded-xl shadow-md">
                    <div className="text-4xl font-bold text-brand-600 mb-2">
                      75%
                    </div>
                    <p className="text-enterprise-600">Yield Improvement</p>
                  </div>
                  <div className="text-center p-8 bg-white rounded-xl shadow-md">
                    <div className="text-4xl font-bold text-brand-600 mb-2">
                      60%
                    </div>
                    <p className="text-enterprise-600">Waste Reduction</p>
                  </div>
                  <div className="text-center p-8 bg-white rounded-xl shadow-md">
                    <div className="text-4xl font-bold text-brand-600 mb-2">
                      40%
                    </div>
                    <p className="text-enterprise-600">Cost Savings</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="py-20 bg-gradient-to-br from-brand-50 to-cyber-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-enterprise-900 mb-6">
                Powerful Features
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Everything needed to manage complex timber processing operations
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => {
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
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-enterprise-900 mb-6">
                Use Cases
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Optimize every stage of timber processing
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {useCases.map((useCase, index) => (
                <Card
                  key={index}
                  className="py-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-2 border-brand-100"
                >
                  <CardHeader>
                    <CardTitle className="text-xl text-enterprise-900">
                      {useCase.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-enterprise-600">{useCase.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
        <section className="py-20 bg-gradient-to-br from-brand-50 to-cyber-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-enterprise-900 mb-6">
                Pricing Plans
              </h2>
              <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
                Choose the plan that fits your timber operation
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  name: "Basic",
                  price: "₹75,000",
                  features: [
                    "Up to 15 users",
                    "Basic inventory tracking",
                    "Email support",
                    "Single location",
                  ],
                },
                {
                  name: "Professional",
                  price: "₹1,50,000",
                  features: [
                    "Up to 50 users",
                    "Advanced analytics",
                    "24/7 phone support",
                    "Multiple locations",
                    "API access",
                  ],
                  highlight: true,
                },
                {
                  name: "Enterprise",
                  price: "Custom",
                  features: [
                    "Unlimited users",
                    "Custom workflows",
                    "Dedicated support",
                    "Unlimited locations",
                    "White-label option",
                  ],
                },
              ].map((plan, index) => (
                <Card
                  key={index}
                  className={`transition-all duration-300 py-4 hover:shadow-xl hover:-translate-y-1 ${plan.highlight ? "border-2 border-brand-500 shadow-lg" : "border-2 border-gray-200"}`}
                >
                  <CardHeader>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="text-3xl font-bold text-brand-600 mt-4">
                      {plan.price}
                    </div>
                    <p className="text-sm text-enterprise-600 mt-2">/month</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {plan.features.map((feature, featureIndex) => (
                        <div
                          key={featureIndex}
                          className="flex items-center gap-3"
                        >
                          <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />
                          <span className="text-enterprise-700">{feature}</span>
                        </div>
                      ))}
                      <Button className="w-full mt-6 bg-brand-600 hover:bg-brand-700">
                        Get Started
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
        <section className="py-20 bg-gradient-to-r from-brand-600 to-cyber-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Transform Your Timber Operations?
            </h2>
            <p className="text-xl text-gray-100 mb-8 max-w-2xl mx-auto">
              Schedule a demo and see how Timber Plant ERP can increase
              efficiency and reduce costs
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
