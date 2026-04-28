"use client";
import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  ArrowRight,
  Bot,
  LucideIcon,
  Play,
  Pause,
  Maximize,
  Minimize,
} from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

interface UseCase {
  title: string;
  description: string;
}

interface PricingPlan {
  name: string;
  price: string;
  features: string[];
  highlight?: boolean;
}

interface TechnicalSpec {
  label: string;
  value: string;
}

interface Integration {
  name: string;
  description: string;
  icon?: LucideIcon;
}

interface ComparisonItem {
  feature: string;
  basic: string;
  standard: string;
  premium: string;
}

interface RoiBenefit {
  metric: string;
  improvement: string;
  description: string;
}

interface ProductDetailTemplateProps {
  productName: string;
  productSubtitle: string;
  description: string;
  icon: LucideIcon;
  overviewTitle: string;
  overviewText: string;
  highlights: string[];
  features: Feature[];
  useCases: UseCase[];
  pricingPlans: PricingPlan[];
  ctaHeading: string;
  ctaText: string;
  // New comprehensive sections
  technicalSpecs?: TechnicalSpec[];
  integrations?: Integration[];
  comparisonData?: ComparisonItem[];
  roiBenefits?: RoiBenefit[];
  securityCompliance?: string[];
}

export default function ProductDetailTemplate(
  props: ProductDetailTemplateProps,
) {
  const [heroVisible, setHeroVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const heroRef = useRef(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout>(null);
  const IconComponent = props.icon;

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }

    // Show button briefly on click
    setShowButton(true);

    // Clear existing timeout
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }

    // Hide button after 2 seconds
    hideTimeoutRef.current = setTimeout(() => {
      setShowButton(false);
    }, 2000);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);

    // Show button briefly on click
    setShowButton(true);

    // Clear existing timeout
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }

    // Hide button after 2 seconds
    hideTimeoutRef.current = setTimeout(() => {
      setShowButton(false);
    }, 2000);
  };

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

    // Listen for escape key to exit fullscreen
    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      observer.disconnect();
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isFullscreen]);

  return (
    <div className="">
      {isFullscreen && (
        <div
          className="fixed inset-0 bg-black z-40"
          onClick={() => setIsFullscreen(false)}
        />
      )}

      <main>
        <section
          ref={heroRef}
          className={`relative bg-black overflow-hidden group transition-all duration-300 ${
            isFullscreen
              ? "fixed inset-0 z-50 w-screen h-screen"
              : "w-full h-[530px]"
          }`}
        >
          <video
            ref={videoRef}
            muted
            className="absolute inset-0 w-full h-full object-cover"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          >
            <source src="/Samplevid.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/30"></div>
          <div
            onClick={togglePlayPause}
            className="absolute inset-0 cursor-pointer z-5"
          />
          <div
            className={`absolute inset-0 flex items-center justify-center z-10 transition-opacity duration-300 pointer-events-none ${
              showButton ? "opacity-100" : "opacity-0"
            }`}
          >
            <button
              onClick={togglePlayPause}
              className="pointer-events-auto w-20 h-20 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-all"
              aria-label={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? (
                <Pause className="w-10 h-10 text-white fill-white" />
              ) : (
                <Play className="w-10 h-10 text-white fill-white" />
              )}
            </button>
          </div>
          <button
            onClick={toggleFullscreen}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/30 flex items-center justify-center backdrop-blur-sm hover:bg-white/50 transition-all z-10 pointer-events-auto"
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <Minimize className="w-5 h-5 text-white" />
            ) : (
              <Maximize className="w-5 h-5 text-white" />
            )}
          </button>
        </section>
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                  {props.overviewTitle}
                </h2>
                <p className="text-base text-enterprise-600 mb-4 leading-relaxed">
                  {props.overviewText}
                </p>
                <div className="space-y-4">
                  {props.highlights.map((highlight, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="w-6 h-6 text-brand-500 flex-shrink-0" />
                      <span className="text-enterprise-700">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gradient-to-br from-brand-50 to-cyber-50 rounded-2xl p-8 border-2 border-brand-100">
                <div className="space-y-6">
                  {[
                    { value: "95%", label: "Satisfaction Rate" },
                    { value: "99.9%", label: "Uptime" },
                    { value: "24/7", label: "Support" },
                  ].map((stat, index) => (
                    <div
                      key={index}
                      className="text-center p-6 bg-white rounded-xl shadow-md"
                    >
                      <div className="text-3xl font-bold text-brand-600 mb-1">
                        {stat.value}
                      </div>
                      <p className="text-sm text-enterprise-600">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="py-12 bg-gradient-to-br from-brand-50 to-cyber-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                Powerful Features
              </h2>
              <p className="text-lg text-enterprise-600 max-w-3xl mx-auto">
                Everything you need for success
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {props.features.map((feature, index) => {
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
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                Use Cases
              </h2>
              <p className="text-lg text-enterprise-600 max-w-3xl mx-auto">
                Real-world applications and benefits
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {props.useCases.map((useCase, index) => (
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
        <section className="py-12 bg-gradient-to-br from-brand-50 to-cyber-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                Pricing Plans
              </h2>
              <p className="text-lg text-enterprise-600 max-w-3xl mx-auto">
                Choose the plan that fits your business needs
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {props.pricingPlans.map((plan, index) => (
                <Card
                  key={index}
                  className={`transition-all duration-300 py-4 hover:shadow-xl hover:-translate-y-1 ${
                    plan.highlight
                      ? "border-2 border-brand-500 shadow-lg"
                      : "border-2 border-gray-200"
                  }`}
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

        {/* Technical Specifications Section */}
        {props.technicalSpecs && props.technicalSpecs.length > 0 && (
          <section className="py-12 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                  Technical Specifications
                </h2>
                <p className="text-lg text-enterprise-600 max-w-3xl mx-auto">
                  Detailed system requirements and technical details
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {props.technicalSpecs.map((spec, index) => (
                  <Card
                    key={index}
                    className="py-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <CardHeader>
                      <CardTitle className="text-lg text-brand-600">
                        {spec.label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-enterprise-700 font-semibold text-lg">
                        {spec.value}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Integration & Compatibility Section */}
        {props.integrations && props.integrations.length > 0 && (
          <section className="py-12 bg-gradient-to-br from-brand-50 to-cyber-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                  Integrations & Compatibility
                </h2>
                <p className="text-lg text-enterprise-600 max-w-3xl mx-auto">
                  Seamlessly connect with third-party platforms and services
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {props.integrations.map((integration, index) => {
                  const IntegrationIcon = integration.icon;
                  return (
                    <Card
                      key={index}
                      className="py-4 hover:shadow-xl hover:-translate-y-1  transition-all duration-300"
                    >
                      {IntegrationIcon && (
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-brand-100 rounded-lg flex items-center justify-center">
                              <IntegrationIcon className="w-6 h-6 text-brand-600" />
                            </div>
                            <CardTitle className="text-lg">
                              {integration.name}
                            </CardTitle>
                          </div>
                        </CardHeader>
                      )}
                      {!IntegrationIcon && (
                        <CardHeader>
                          <CardTitle className="text-lg">
                            {integration.name}
                          </CardTitle>
                        </CardHeader>
                      )}
                      <CardContent>
                        <p className="text-enterprise-600">
                          {integration.description}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ROI & Benefits Section */}
        {props.roiBenefits && props.roiBenefits.length > 0 && (
          <section className="py-12 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                  ROI & Business Benefits
                </h2>
                <p className="text-lg text-enterprise-600 max-w-3xl mx-auto">
                  Measurable improvements and tangible returns on investment
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {props.roiBenefits.map((benefit, index) => (
                  <Card
                    key={index}
                    className="py-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-2 border-brand-200"
                  >
                    <CardContent className="pt-6">
                      <div className="mb-4">
                        <div className="inline-block bg-brand-100 text-brand-600 px-4 py-2 rounded-lg font-bold text-xl mb-3">
                          {benefit.improvement}
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-enterprise-900 mb-2">
                        {benefit.metric}
                      </h3>
                      <p className="text-enterprise-600">
                        {benefit.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Feature Comparison Table */}
        {props.comparisonData && props.comparisonData.length > 0 && (
          <section className="py-12 bg-gradient-to-br from-brand-50 to-cyber-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                  Feature Comparison
                </h2>
                <p className="text-lg text-enterprise-600 max-w-3xl mx-auto">
                  Compare plans and choose the perfect fit for your needs
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-brand-500">
                      <th className="text-left py-4 px-6 font-bold text-enterprise-900">
                        Feature
                      </th>
                      <th className="text-center py-4 px-6 font-bold text-enterprise-900">
                        Basic
                      </th>
                      <th className="text-center py-4 px-6 font-bold text-enterprise-900">
                        Standard
                      </th>
                      <th className="text-center py-4 px-6 font-bold text-brand-600">
                        Premium
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {props.comparisonData.map((item, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 hover:bg-white/50 transition-colors"
                      >
                        <td className="py-4 px-6 font-semibold text-enterprise-900">
                          {item.feature}
                        </td>
                        <td className="py-4 px-6 text-center text-enterprise-600">
                          {item.basic === "✓" ? (
                            <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            item.basic
                          )}
                        </td>
                        <td className="py-4 px-6 text-center text-enterprise-600">
                          {item.standard === "✓" ? (
                            <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            item.standard
                          )}
                        </td>
                        <td className="py-4 px-6 text-center text-enterprise-600 font-semibold">
                          {item.premium === "✓" ? (
                            <CheckCircle className="w-5 h-5 text-brand-500 mx-auto" />
                          ) : (
                            item.premium
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Security & Compliance Section */}
        {props.securityCompliance && props.securityCompliance.length > 0 && (
          <section className="py-12 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-enterprise-900 mb-4">
                  Security & Compliance
                </h2>
                <p className="text-lg text-enterprise-600 max-w-3xl mx-auto">
                  Enterprise-grade security and regulatory compliance standards
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {props.securityCompliance.map((compliance, index) => (
                  <div
                    key={index}
                    className="p-6 border-2 border-brand-200 rounded-lg py-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-gradient-to-br from-brand-50 to-transparent"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-6 h-6 text-brand-500 flex-shrink-0 mt-1" />
                      <p className="text-enterprise-700 font-semibold">
                        {compliance}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="py-12 bg-gradient-to-r from-brand-600 to-cyber-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              {props.ctaHeading}
            </h2>
            <p className="text-lg text-gray-100 mb-6 max-w-2xl mx-auto">
              {props.ctaText}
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
