"use client";
import ContactForm from "@/components/ContactForm";
import GlobalPresenceMap from "@/components/GlobalPresenceMap";
import LazyWrapper from "@/components/LazyWrapper";
import Navbar from "@/components/Navbar";
import AnimatedNetworkCanvas from "@/components/ui/AnimatedNetwokCanvas";
import { Button } from "@/components/ui/button";
import FeatureCard from "@/components/ui/FeatureCard";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle,
  Clock,
  Cloud,
  Database,
  Globe,
  Lock,
  Shield,
  Zap,
} from "lucide-react";
import { Suspense } from "react";

const coreFeatures = [
  {
    icon: Clock,
    title: "Real-Time Tracking & Inventory",
    description:
      "Continuously syncs cargo/tally updates using Firebase Firestore. Offline persistence ensures port operators can log data even offline, with auto-sync when connectivity returns.",
  },
  {
    icon: Shield,
    title: "Secure Authentication & Roles",
    description:
      "Enterprise-grade login with OAuth/SSO or email/password. Fine-grained security rules ensure each user only sees permitted data with end-to-end encryption.",
  },
  {
    icon: Cloud,
    title: "Scalable, Serverless Backend",
    description:
      "Core business logic runs as Google Cloud Functions, auto-scaling microservices with zero server management for REST APIs and event-driven tasks.",
  },
  {
    icon: Zap,
    title: "Instant Notifications",
    description:
      "Leverages Firebase Cloud Messaging (FCM) to push real-time alerts for shipment arrivals, deadline reminders, and critical updates.",
  },
  {
    icon: BarChart3,
    title: "Modular ERP Components",
    description:
      "Plug-and-play architecture: tallying, invoicing, container tracking modules can be enabled or customized per client with external system integration.",
  },
  {
    icon: Database,
    title: "AI-Augmented Development",
    description:
      "UI and content built with Builder.io's visual builder and AI code generation, enabling non-technical staff to update content without deployments.",
  },
];
const HomePage = () => {
  const [heroRef, heroVisible] = useScrollAnimation({ threshold: 0.2 });
  const [featuresRef, featuresVisible] = useScrollAnimation({ threshold: 0.1 });
  const [securityRef, securityVisible] = useScrollAnimation({ threshold: 0.1 });
  const [mapRef, mapVisible] = useScrollAnimation({ threshold: 0.1 });

  return (
    <section className="">
      <div className="min-h-screen">
        <section
          ref={heroRef}
          className="relative py-40 overflow-hidden 
    bg-gradient-to-br 
    from-[#6b86b6] 
    via-[#4e73b6] 
    to-[#365fa3]"
        >
          <Suspense fallback={null}>
            <AnimatedNetworkCanvas density="low" />
          </Suspense>
          <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-cyan-300/5 pointer-events-none z-10"></div>
          <div className="relative max-w-full mx-auto px-4 sm:px-6 md:px-8 lg:px-10 xl:px-16 z-30 -mt-3 pb-[9px]">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6 md:gap-8 lg:gap-10 items-start -mt-[14px] pb-[9px]">
              <div className="col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2 text-center md:text-left lg:text-left pb-[9px]">
                <div className="inline-flex items-center bg-gradient-to-r from-brand-500/40 to-tech-500/40 dark:from-slate-800/70 dark:to-slate-700/70 text-white text-xs sm:text-sm font-medium px-3 sm:px-4 py-2 rounded-full mb-4 sm:mb-6 border border-brand-400/30 backdrop-blur-md shadow-lg shadow-brand-500/20">
                  <Bot className="w-3 h-3 sm:w-4 sm:h-4 mr-2 animate-mechanical-rotate" />
                  Smart ERP & Logistics Tracking Platform
                </div>
                <h1 className=" text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 drop-shadow-lg">
                  The Future Of{" "}
                  <span className="text-cyan-300 font-bold drop-shadow-lg">
                    Maritime
                  </span>{" "}
                  & Supply Chain With{" "}
                  <span className="text-teal-300 font-bold drop-shadow-lg">
                    Automation
                  </span>
                </h1>
                <p className="text-base sm:text-lg lg:text-xl text-gray-100 mb-6 sm:mb-8 leading-relaxed drop-shadow-md font-medium px-2 sm:px-0">
                  Portlinks India revolutionizes port operations with real-time
                  tracking, AI-powered insights, and seamless automation. Built
                  on Google's Firebase, our enterprise-grade solution delivers
                  unified cargo, inventory and workflow management.
                </p>
                <div className="flex flex-col items-center sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start px-4 sm:px-0">
                  {/* <Button
                    size="lg"
                    onClick={() => {
                      // Trigger the floating inquiry modal
                      if ((window as any).triggerInquiryModal) {
                        (window as any).triggerInquiryModal();
                      }
                    }}
                    className="bg-gradient-to-r from-brand-700 to-tech-700 hover:from-brand-800 hover:to-tech-800 text-white px-6 sm:px-8 py-3 text-base sm:text-lg w-full sm:w-auto"
                  >
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                  </Button> */}
                  <ContactForm
                    size={"lg"}
                    className="px-8 sm:px-8 py-3 text-base font-bold w-full sm:w-auto"
                  />
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => {
                      // Scroll to features section
                      const featuresSection =
                        document.getElementById("features");
                      if (featuresSection) {
                        featuresSection.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className="border-2 border-white text-white font-bold bg-white/30 hover:bg-white/40 px-6 sm:px-8 py-3 text-base  backdrop-blur-sm drop-shadow-lg w-full sm:w-auto"
                  >
                    Learn More
                  </Button>
                </div>
              </div>
              <div className="col-span-1 md:col-span-1 lg:col-span-2 xl:col-span-3 relative mt-6 md:mt-4 lg:mt-2 xl:mt-0">
                {/* Main Container with Optimized Design */}
                <div className="relative rounded-xl sm:rounded-2xl lg:rounded-[2rem] overflow-hidden shadow-lg border border-brand-400/20 min-h-[320px] sm:min-h-[400px] md:min-h-[500px] lg:min-h-[720px] h-full w-full -mt-1 pb-[50px] bg-gradient-to-br from-slate-900/80 via-brand-900/70 to-cyber-900/80">
                  {/* Content Overlay - Static placeholder for LCP, MediaUpload loads later */}
                  <div className="absolute inset-0 z-30 min-h-[320px] sm:min-h-[400px] md:min-h-[500px] lg:min-h-[718px] flex items-center justify-center text-white p-4 sm:p-8">
                    <div className="text-center max-w-sm sm:max-w-md">
                      <div className="mb-4 sm:mb-6">
                        <div className="w-16 sm:w-20 h-16 sm:h-20 mx-auto bg-gradient-to-br from-brand-400 to-electric-400 rounded-lg flex items-center justify-center opacity-80">
                          <Cloud className="w-8 sm:w-10 h-8 sm:h-10 text-white" />
                        </div>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3">
                        Maritime Operations Hub
                      </h3>
                      <p className="text-gray-200 text-xs sm:text-sm">
                        Real-time tracking & automation for your port operations
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      {/* features */}
      <section
        id="features"
        ref={featuresRef}
        className="py-12 sm:py-16 lg:py-20"
      >
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center bg-tech-100 text-tech-700 text-xs xs:text-sm font-medium px-3 xs:px-4 py-1.5 xs:py-2 rounded-full mb-4 xs:mb-6 hover:scale-105 transition-transform duration-300">
              <Zap className="w-3 xs:w-4 h-3 xs:h-4 mr-1 xs:mr-2 animate-pulse" />
              Core Capabilities
            </div>
            <h2 className="text-xl xs:text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-enterprise-900 mb-3 xs:mb-4 sm:mb-6">
              Powerful Features for Modern Port Operations
            </h2>
            <p className="text-sm xs:text-base sm:text-lg md:text-lg lg:text-xl text-enterprise-600 max-w-3xl mx-auto px-3 xs:px-4 sm:px-0">
              PORTLINKS INDIA delivers comprehensive solutions for maritime
              supply chains with cutting-edge technology and enterprise-grade
              reliability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8 lg:gap-12">
            {coreFeatures.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                gradient={index % 3 === 0}
                delay={featuresVisible ? (index + 1) * 100 : 0}
              />
            ))}
          </div>
        </div>
      </section>
      {/* security */}
      <section
        id="security"
        ref={securityRef}
        className="py-12 sm:py-16 lg:py-20 bg-white"
      >
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div
              className={`transition-all duration-1000 ${
                securityVisible
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-10"
              }`}
            >
              <div className="inline-flex items-center bg-brand-100 text-brand-700 text-xs xs:text-sm font-medium px-3 xs:px-4 py-1.5 xs:py-2 rounded-full mb-4 xs:mb-6 hover:scale-105 transition-transform duration-300">
                <Lock className="w-3 xs:w-4 h-3 xs:h-4 mr-1 xs:mr-2 animate-pulse" />
                Data Security & Privacy
              </div>
              <h2 className="text-xl xs:text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-enterprise-900 mb-3 xs:mb-4 sm:mb-6">
                Enterprise-Grade Security & Offline Support
              </h2>
              <p className="text-sm xs:text-base sm:text-lg md:text-lg lg:text-lg text-enterprise-600 mb-4 xs:mb-6 sm:mb-8">
                PORTLINKS INDIA inherits Firebase's robust security model,
                providing Google-grade data protection and privacy by design.
                Built for enterprise compliance and high reliability.
              </p>

              <div className="space-y-4">
                {[
                  {
                    title: "End-to-End Encryption",
                    desc: "All network traffic encrypted with HTTPS/TLS, data encrypted at rest by default",
                  },
                  {
                    title: "Offline Persistence",
                    desc: "Applications remain usable with intermittent connectivity, auto-sync when reconnected",
                  },
                  {
                    title: "Role-Based Access",
                    desc: "Fine-grained permissions with customer-managed encryption keys for strict requirements",
                  },
                ].map((item, index) => (
                  <div
                    key={index}
                    className={`flex items-start space-x-3 transition-all duration-700 ${
                      securityVisible
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 translate-x-10"
                    }`}
                    style={{ animationDelay: `${(index + 1) * 200}ms` }}
                  >
                    <CheckCircle className="w-6 h-6 text-tech-500 mt-0.5 flex-shrink-0 animate-pulse" />
                    <div>
                      <h4 className="font-semibold text-enterprise-800 hover:text-brand-700 transition-colors duration-300">
                        {item.title}
                      </h4>
                      <p className="text-enterprise-600 hover:text-enterprise-700 transition-colors duration-300">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`relative transition-all duration-1000 ${
                securityVisible
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 translate-x-10"
              }`}
            >
              <div className="bg-gradient-to-br from-brand-50 to-tech-50 rounded-2xl p-8 border border-gray-200 hover-lift">
                <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3 xs:gap-4 sm:gap-6">
                  {[
                    {
                      icon: Shield,
                      title: "99.9% Uptime",
                      desc: "Google Cloud reliability",
                      color: "brand",
                    },
                    {
                      icon: Globe,
                      title: "Global CDN",
                      desc: "Instant deployment",
                      color: "tech",
                    },
                    {
                      icon: Lock,
                      title: "SOC 2 Compliant",
                      desc: "Enterprise security",
                      color: "brand",
                    },
                    {
                      icon: Database,
                      title: "Auto Backup",
                      desc: "Never lose data",
                      color: "tech",
                    },
                  ].map((item: any, index) => (
                    <div
                      key={index}
                      className={`text-center group transition-all duration-500  animate-fade-in-up p-2 xs:p-3 sm:p-4 ${
                        securityVisible
                          ? `animate-delay-${(index + 3) * 150}`
                          : ""
                      }`}
                    >
                      <div className="w-12 xs:w-14 sm:w-16 h-12 xs:h-14 sm:h-16 bg-white rounded-xl flex items-center justify-center mx-auto mb-2 xs:mb-3 sm:mb-4 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-md">
                        <item.icon
                          className={`h-6 xs:h-7 sm:h-8 w-6 xs:w-7 sm:w-8 text-${item.color}-600 transition-transform duration-300 group-hover:scale-110`}
                        />
                      </div>
                      <h4 className="font-semibold text-xs xs:text-sm sm:text-base text-enterprise-800 transition-colors duration-300 group-hover:text-brand-700">
                        {item.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-enterprise-600 transition-colors duration-300 group-hover:text-enterprise-700">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Presence Map Section */}
      <section
        ref={mapRef}
        className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-slate-50 to-gray-100 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-circuit-pattern opacity-5"></div>
        <div className="relative max-w-full mx-auto px-3 xs:px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16">
          <div
            className={`transition-all duration-1000 ${
              mapVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <LazyWrapper className="min-h-[280px] sm:min-h-[350px] md:min-h-[400px] lg:min-h-[500px]">
              <GlobalPresenceMap />
            </LazyWrapper>
          </div>
        </div>

        {/* Background Decorative Elements */}
        <div className="absolute top-10 left-10 w-2 h-2 bg-brand-400 rounded-full animate-pulse opacity-40"></div>
        <div
          className="absolute bottom-10 right-20 w-3 h-3 bg-cyber-400 rounded-full animate-pulse opacity-30"
          style={{ animationDelay: "1s" }}
        ></div>
        <div className="absolute top-1/3 left-1/4 w-1 h-1 bg-brand-500 rounded-full animate-ping opacity-50"></div>
        <div
          className="absolute bottom-1/3 right-1/3 w-1.5 h-1.5 bg-cyber-500 rounded-full animate-ping opacity-40"
          style={{ animationDelay: "2s" }}
        ></div>
      </section>
    </section>
  );
};

export default HomePage;
