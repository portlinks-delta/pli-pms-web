"use client";
import { useState, useRef, useEffect } from "react";
import {
  Bot,
  Shield,
  Zap,
  Globe,
  Users,
  BookOpen,
  TrendingUp,
  Briefcase,
  Users2,
  Heart,
  Target,
  Award,
  Calendar,
  DollarSign,
  CheckCircle,
} from "lucide-react";
import OptimizedImage from "@/components/OptimisedImage";

export default function About() {
  const [aboutVisible, setAboutVisible] = useState(false);
  const aboutRef = useRef(null);
  const [milestonesVisible, setMilestonesVisible] = useState(false);
  const milestonesRef = useRef(null);
  const [partnersVisible, setPartnersVisible] = useState(false);
  const partnersRef = useRef(null);

  const milestones = [
    {
      date: "January 2025",
      title: "Series A Funding Closed",
      description:
        "Successfully raised $5M Series A, achieving $25M valuation.",
      icon: TrendingUp,
      status: "completed",
    },
    {
      date: "December 2024",
      title: "ISO 27001 Certification Achieved",
      description:
        "Obtained international security certification for enterprise operations.",
      icon: Award,
      status: "completed",
    },
    {
      date: "November 2024",
      title: "50+ Successful Deployments",
      description:
        "Deployed platform across major Indian ports with 99.9% uptime.",
      icon: Target,
      status: "completed",
    },
    {
      date: "October 2024",
      title: "MEITY & Startup India Approval",
      description:
        "Approved under MEITY standards and recognized by Startup India program.",
      icon: CheckCircle,
      status: "completed",
    },
    {
      date: "Q2 2025",
      title: "Regional Expansion",
      description: "Expand operations to 25 additional ports across India.",
      icon: TrendingUp,
      status: "upcoming",
    },
    {
      date: "Q3 2025",
      title: "International Launch",
      description: "Launch pilot programs in Southeast Asian ports.",
      icon: Users,
      status: "upcoming",
    },
    {
      date: "Q4 2025",
      title: "Series B Funding Target",
      description: "Close Series B funding round for global expansion.",
      icon: DollarSign,
      status: "upcoming",
    },
    {
      date: "2026",
      title: "Global Market Leader",
      description: "Establish operations across 200+ ports globally.",
      icon: Award,
      status: "upcoming",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "upcoming":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setAboutVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );

    const milestonesObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setMilestonesVisible(true);
            milestonesObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );

    const partnersObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setPartnersVisible(true);
            partnersObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );

    if (aboutRef.current) {
      observer.observe(aboutRef.current);
    }
    if (milestonesRef.current) {
      milestonesObserver.observe(milestonesRef.current);
    }
    if (partnersRef.current) {
      partnersObserver.observe(partnersRef.current);
    }

    return () => {
      observer.disconnect();
      milestonesObserver.disconnect();
      partnersObserver.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen">
      <main>
        {/* About Us Section */}
        <section
          id="about"
          ref={aboutRef}
          className="py-12 sm:py-16 md:py-20 lg:py-40 bg-gradient-to-br from-enterprise-50 via-white to-brand-50 relative overflow-hidden"
          style={{ marginTop: "40px" }}
        >
          <div className="absolute inset-0 bg-circuit-pattern opacity-5"></div>
          <div className="relative max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8 lg:px-8">
            {/* Header */}
            <div className="text-center mb-12 sm:mb-16">
              <h2
                className={`text-xl xs:text-2xl sm:text-3xl md:text-4xl lg:text-4xl xl:text-5xl font-bold text-enterprise-800 mb-3 xs:mb-4 sm:mb-6 transition-all duration-1000 ${aboutVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
              >
                About <span className="text-brand-500">PORTLINKS INDIA</span>
              </h2>
              <div
                className={`w-20 xs:w-24 h-1 bg-gradient-to-r from-brand-500 to-cyber-600 mx-auto rounded-full mb-6 xs:mb-8 transition-all duration-1000 ${aboutVisible ? "opacity-100 scale-100" : "opacity-0 scale-50"
                  }`}
                style={{ animationDelay: "0.2s" }}
              ></div>
              <p
                className={`text-sm xs:text-base sm:text-lg md:text-lg lg:text-xl text-enterprise-600 max-w-4xl mx-auto leading-relaxed transition-all duration-1000 px-3 xs:px-4 sm:px-0 ${aboutVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
                style={{ animationDelay: "0.3s" }}
              >
                Revolutionizing maritime operations through cutting-edge AI
                technology and comprehensive digital solutions
              </p>
            </div>

            {/* Story & Mission Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xs:gap-6 sm:gap-8 lg:gap-12 xl:gap-16 mb-8 sm:mb-12 md:mb-16 lg:mb-20">
              {/* Our Story */}
              <div
                className={`transition-all duration-1000 ${aboutVisible
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-10"
                  }`}
                style={{ animationDelay: "0.4s" }}
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover-lift">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-brand-500 to-cyber-600 rounded-xl flex items-center justify-center mr-4">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-enterprise-800">
                      Our Story
                    </h3>
                  </div>
                  <p className="text-enterprise-600 leading-relaxed mb-4">
                    Founded with a vision to transform India's maritime
                    infrastructure, PORTLINKS INDIA emerged from the need to
                    modernize port operations through intelligent automation and
                    data-driven insights.
                  </p>
                  <p className="text-enterprise-600 leading-relaxed mb-4">
                    We recognized that traditional port management systems were
                    struggling to keep pace with the demands of modern global
                    trade, leading to inefficiencies and missed opportunities.
                  </p>
                  <p className="text-enterprise-600 leading-relaxed">
                    Our team of maritime experts, software engineers, and AI
                    specialists came together to create a comprehensive solution
                    that bridges the gap between traditional operations and
                    future possibilities.
                  </p>
                </div>
              </div>

              {/* Our Mission */}
              <div
                className={`transition-all duration-1000 ${aboutVisible
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 translate-x-10"
                  }`}
                style={{ animationDelay: "0.6s" }}
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover-lift">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-electric-500 to-neon-600 rounded-xl flex items-center justify-center mr-4">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-enterprise-800">
                      Our Mission
                    </h3>
                  </div>
                  <p className="text-enterprise-600 leading-relaxed mb-4">
                    To empower India's maritime industry with intelligent,
                    scalable, and user-friendly digital solutions that enhance
                    operational efficiency while reducing environmental impact.
                  </p>
                  <p className="text-enterprise-600 leading-relaxed mb-4">
                    We strive to make advanced technology accessible to ports of
                    all sizes, from major commercial harbors to specialized
                    terminals, ensuring that digital transformation benefits the
                    entire maritime ecosystem.
                  </p>
                  <p className="text-enterprise-600 leading-relaxed">
                    Our commitment extends beyond technology — we're building
                    partnerships that drive sustainable growth in India's
                    maritime sector.
                  </p>
                </div>
              </div>
            </div>

            {/* Values & Achievements */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-12 sm:mb-16">
              {/* Values */}
              <div
                className={`col-span-1 md:col-span-2 transition-all duration-1000 ${aboutVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
                style={{ animationDelay: "0.8s" }}
              >
                <div className="bg-gradient-to-br from-brand-500 via-brand-600 to-cyber-600 rounded-2xl p-8 text-white relative overflow-hidden">
                  <div className="absolute inset-0 bg-circuit-pattern opacity-10"></div>
                  <div className="relative z-10">
                    <div className="flex items-center mb-6">
                      <Heart className="w-8 h-8 mr-3" />
                      <h3 className="text-2xl font-bold">Our Core Values</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center">
                          <Shield className="w-4 h-4 mr-2" />
                          Innovation Excellence
                        </h4>
                        <p className="text-sm opacity-90">
                          Continuously pushing boundaries with cutting-edge AI
                          and automation technologies.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center">
                          <Users className="w-4 h-4 mr-2" />
                          Client Partnership
                        </h4>
                        <p className="text-sm opacity-90">
                          Building long-term relationships through transparent
                          communication and reliable support.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center">
                          <Globe className="w-4 h-4 mr-2" />
                          Sustainable Growth
                        </h4>
                        <p className="text-sm opacity-90">
                          Developing solutions that promote environmental
                          responsibility and economic efficiency.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center">
                          <Zap className="w-4 h-4 mr-2" />
                          Operational Excellence
                        </h4>
                        <p className="text-sm opacity-90">
                          Delivering reliable, scalable, and user-friendly
                          solutions that exceed expectations.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Achievements */}
              <div
                className={`transition-all duration-1000 ${aboutVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
                style={{ animationDelay: "1s" }}
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover-lift">
                  <div className="flex items-center mb-6">
                    <Award className="w-8 h-8 text-brand-500 mr-3" />
                    <h3 className="text-xl font-bold text-enterprise-800">
                      Key Achievements
                    </h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-brand-500 rounded-full mr-3 animate-pulse"></div>
                      <span className="text-sm text-enterprise-600">
                        50+ Successful Deployments
                      </span>
                    </div>
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 bg-cyber-500 rounded-full mr-3 animate-pulse"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                      <span className="text-sm text-enterprise-600">
                        99.9% System Uptime
                      </span>
                    </div>
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 bg-electric-500 rounded-full mr-3 animate-pulse"
                        style={{ animationDelay: "0.4s" }}
                      ></div>
                      <span className="text-sm text-enterprise-600">
                        40% Efficiency Improvement
                      </span>
                    </div>
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 bg-neon-500 rounded-full mr-3 animate-pulse"
                        style={{ animationDelay: "0.6s" }}
                      ></div>
                      <span className="text-sm text-enterprise-600">
                        24/7 Expert Support
                      </span>
                    </div>
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 bg-tech-500 rounded-full mr-3 animate-pulse"
                        style={{ animationDelay: "0.8s" }}
                      ></div>
                      <span className="text-sm text-enterprise-600">
                        ISO 27001 Certified
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Team & Leadership */}
            <div
              className={`text-center transition-all duration-1000 ${aboutVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
                }`}
              style={{ animationDelay: "1.2s" }}
            >
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100">
                <div className="flex items-center justify-center mb-6">
                  <Users2 className="w-8 h-8 text-brand-500 mr-3" />
                  <h3 className="text-2xl font-bold text-enterprise-800">
                    Expert Leadership Team
                  </h3>
                </div>
                <p className="text-enterprise-600 leading-relaxed max-w-4xl mx-auto mb-8">
                  Our diverse team combines decades of maritime industry
                  experience with cutting-edge technology expertise. Led by
                  industry veterans and innovation pioneers, we bring together
                  the perfect blend of domain knowledge and technical
                  excellence.
                </p>
                <div className="grid md:grid-cols-3 gap-6 text-center">
                  <div className="p-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-brand-500 to-cyber-600 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Briefcase className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="font-semibold text-enterprise-800">
                      25+ Years
                    </h4>
                    <p className="text-sm text-enterprise-600">
                      Maritime Industry Experience
                    </p>
                  </div>
                  <div className="p-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-electric-500 to-neon-600 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Bot className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="font-semibold text-enterprise-800">
                      AI Specialists
                    </h4>
                    <p className="text-sm text-enterprise-600">
                      Machine Learning & Automation
                    </p>
                  </div>
                  <div className="p-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-tech-500 to-enterprise-600 rounded-full flex items-center justify-center mx-auto mb-3">
                      <TrendingUp className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="font-semibold text-enterprise-800">
                      Growth Focus
                    </h4>
                    <p className="text-sm text-enterprise-600">
                      Scalable Solution Architecture
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Background Decorative Elements */}
          <div className="absolute top-20 left-10 w-3 h-3 bg-brand-400 rounded-full animate-pulse opacity-40"></div>
          <div
            className="absolute bottom-20 right-20 w-2 h-2 bg-cyber-400 rounded-full animate-pulse opacity-30"
            style={{ animationDelay: "1s" }}
          ></div>
          <div className="absolute top-1/2 left-1/4 w-1 h-1 bg-electric-500 rounded-full animate-ping opacity-50"></div>
          <div
            className="absolute bottom-1/3 right-1/3 w-1.5 h-1.5 bg-tech-500 rounded-full animate-ping opacity-40"
            style={{ animationDelay: "2s" }}
          ></div>
        </section>

        {/* Growth Milestones Timeline Section */}
        <section ref={milestonesRef} className="py-20 bg-white" id="milestones">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={`text-center mb-16 transition-all duration-1000 ${milestonesVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
                }`}
            >
              <div className="inline-flex items-center bg-brand-100 text-brand-700 text-sm font-medium px-4 py-2 rounded-full mb-6 hover:scale-105 transition-transform duration-300">
                <Calendar className="w-4 h-4 mr-2 animate-pulse" />
                Our Journey
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-enterprise-900 mb-6">
                Growth Milestones
              </h2>
              <p className="text-lg sm:text-xl text-enterprise-600 max-w-3xl mx-auto">
                Track our journey of innovation, expansion, and industry
                leadership
              </p>
            </div>

            <div className="space-y-8">
              {milestones.map((milestone, index) => {
                const Icon = milestone.icon;
                return (
                  <div
                    key={index}
                    className={`flex gap-6 transition-all duration-500 ${milestonesVisible
                      ? `opacity-100 animate-fade-in-up animate-delay-${(index + 1) * 100}`
                      : "opacity-0"
                      }`}
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${milestone.status === "completed"
                          ? "bg-green-100"
                          : "bg-blue-100"
                          }`}
                      >
                        <Icon
                          className={`w-6 h-6 ${milestone.status === "completed"
                            ? "text-green-600"
                            : "text-blue-600"
                            }`}
                        />
                      </div>
                      {index < milestones.length - 1 && (
                        <div
                          className={`w-1 h-16 ${milestone.status === "completed"
                            ? "bg-green-200"
                            : "bg-blue-200"
                            }`}
                        ></div>
                      )}
                    </div>

                    <div className="pb-8">
                      <div className="flex items-center gap-4 mb-2">
                        <span
                          className={`text-sm font-bold px-3 py-1 rounded-full ${getStatusColor(milestone.status)}`}
                        >
                          {milestone.status === "completed"
                            ? "Completed"
                            : "Upcoming"}
                        </span>
                        <span className="text-sm text-gray-500 flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {milestone.date}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-enterprise-800 mb-2">
                        {milestone.title}
                      </h3>
                      <p className="text-enterprise-600">
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Partners & Certifications Section */}
        <section
          id="partners"
          ref={partnersRef}
          className="py-16 sm:py-20 md:pt-7 bg-white relative overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="text-center mb-16">
              <div
                className={`inline-flex items-center bg-brand-100 text-brand-700 text-sm font-medium px-4 py-2 rounded-full mb-6 hover:scale-105 transition-transform duration-300 transition-all ${partnersVisible ? "opacity-100" : "opacity-0"
                  }`}
              >
                <Award className="w-4 h-4 mr-2 animate-pulse" />
                Partners & Certifications
              </div>
              <h2
                className={`text-3xl sm:text-4xl lg:text-5xl font-bold text-enterprise-900 mb-4 sm:mb-6 transition-all duration-1000 ${partnersVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
              >
                Trusted By Industry Leaders
              </h2>
              <p
                className={`text-base sm:text-lg lg:text-xl text-enterprise-600 max-w-3xl mx-auto transition-all duration-1000 px-4 sm:px-0 ${partnersVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
                style={{ animationDelay: "0.2s" }}
              >
                PORTLINKS INDIA is recognized and certified by leading
                government bodies and industry partners, ensuring compliance,
                credibility, and innovation.
              </p>
            </div>

            {/* Partners & Certifications Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
              {/* Startup India */}
              <div
                className={`transition-all duration-1000 ${partnersVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
                style={{ animationDelay: "0.3s" }}
              >
                <div className="bg-white rounded-2xl p-8 sm:p-10 border border-gray-200 hover:border-brand-300 transition-all duration-300 hover-lift group h-full flex flex-col items-center text-center shadow-sm hover:shadow-lg">
                  <div className="w-56 h-56 mb-6 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                    <OptimizedImage
                      src="https://cdn.builder.io/api/v1/image/assets%2F0e241f8c5a2b4663bd6cee47a600e50e%2F7bcf4d8971b94a3691274c7853497f81?format=webp&width=800"
                      alt="Startup India Logo"
                      width={224}
                      height={224}
                      className="max-w-full max-h-full"
                    />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-enterprise-800 mb-2">
                    Startup India
                  </h3>
                  <p className="text-sm text-brand-600 font-semibold mb-4">
                    Certification
                  </p>
                  <p className="text-enterprise-600 text-sm leading-relaxed flex-1">
                    Recognized as an approved startup by the Government of
                    India's Startup India program, demonstrating innovation and
                    growth potential in maritime technology.
                  </p>
                  <div className="mt-6 w-full pt-4 border-t border-gray-200">
                    <span className="inline-block bg-brand-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Official Certification
                    </span>
                  </div>
                </div>
              </div>

              {/* MEITY */}
              <div
                className={`transition-all duration-1000 ${partnersVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
                style={{ animationDelay: "0.4s" }}
              >
                <div className="bg-white rounded-2xl p-8 sm:p-10 border border-gray-200 hover:border-cyber-300 transition-all duration-300 hover-lift group h-full flex flex-col items-center text-center shadow-sm hover:shadow-lg">
                  <div className="w-56 h-56 mb-6 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                    <OptimizedImage
                      src="https://cdn.builder.io/api/v1/image/assets%2F0e241f8c5a2b4663bd6cee47a600e50e%2Fc37c890711614660b6dfe5640268d44d?format=webp&width=800"
                      alt="MEITY Logo"
                      width={224}
                      height={224}
                      className="max-w-full max-h-full"
                    />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-enterprise-800 mb-2">
                    MEITY
                  </h3>
                  <p className="text-sm text-cyber-600 font-semibold mb-4">
                    Certification
                  </p>
                  <p className="text-enterprise-600 text-sm leading-relaxed flex-1">
                    Approved under Ministry of Electronics and Information
                    Technology (MEITY) standards, ensuring compliance with
                    national IT and digital governance frameworks for critical
                    infrastructure.
                  </p>
                  <div className="mt-6 w-full pt-4 border-t border-gray-200">
                    <span className="inline-block bg-cyber-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Government Approved
                    </span>
                  </div>
                </div>
              </div>

              {/* Knox */}
              <div
                className={`transition-all duration-1000 ${partnersVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
                  }`}
                style={{ animationDelay: "0.5s" }}
              >
                <div className="bg-white rounded-2xl p-8 sm:p-10 border border-gray-200 hover:border-electric-300 transition-all duration-300 hover-lift group h-full flex flex-col items-center text-center shadow-sm hover:shadow-lg">
                  <div className="w-28 h-28 mb-6 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                    <OptimizedImage
                      src="https://cdn.builder.io/api/v1/image/assets%2F0e241f8c5a2b4663bd6cee47a600e50e%2F78516e66c7d5444e8580965adc405120?format=webp&width=800"
                      alt="Knox Logo"
                      width={112}
                      height={112}
                      className="max-w-full max-h-full"
                    />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-enterprise-800 mb-2">
                    Knox
                  </h3>
                  <p className="text-sm text-electric-600 font-semibold mb-4">
                    Partner
                  </p>
                  <p className="text-enterprise-600 text-sm leading-relaxed flex-1">
                    Strategic partnership with Knox for enterprise-grade
                    security solutions, providing advanced cybersecurity
                    measures and data protection protocols for maritime
                    operations.
                  </p>
                  <div className="mt-6 w-full pt-4 border-t border-gray-200">
                    <span className="inline-block bg-electric-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Strategic Partner
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div
              className={`mt-16 sm:mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 transition-all duration-1000 ${partnersVisible ? "opacity-100" : "opacity-0"
                }`}
              style={{ animationDelay: "0.6s" }}
            >
              {[
                { label: "Government Approvals", value: "2+" },
                { label: "Strategic Partners", value: "5+" },
                { label: "Compliance Standards", value: "10+" },
                { label: "Industry Awards", value: "6+" },
              ].map((stat, index) => (
                <div
                  key={index}
                  className="text-center p-4 sm:p-6 bg-gradient-to-br from-brand-50 to-cyber-50 rounded-xl hover:shadow-lg transition-all duration-300"
                >
                  <div className="text-2xl sm:text-3xl font-bold text-brand-600 mb-2">
                    {stat.value}
                  </div>
                  <p className="text-xs sm:text-sm text-enterprise-600">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Background Decorative Elements */}
          <div className="absolute top-10 right-10 w-2 h-2 bg-brand-400 rounded-full animate-pulse opacity-40"></div>
          <div
            className="absolute bottom-10 left-20 w-3 h-3 bg-cyber-400 rounded-full animate-pulse opacity-30"
            style={{ animationDelay: "1s" }}
          ></div>
          <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-electric-500 rounded-full animate-ping opacity-50"></div>
          <div
            className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-neon-500 rounded-full animate-ping opacity-40"
            style={{ animationDelay: "2s" }}
          ></div>
        </section>
      </main>
    </div>
  );
}
