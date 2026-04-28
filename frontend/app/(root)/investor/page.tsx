"use client";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  TrendingUp,
  Users,
  DollarSign,
  Target,
  CheckCircle,
  Award,
} from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export default function Investor() {
  const [investorRef, investorVisible] = useScrollAnimation({ threshold: 0.1 });
  const [projectsRef, projectsVisible] = useScrollAnimation({ threshold: 0.1 });

  const fundingHistory = [
    {
      round: "Round 1 Funding",
      amount: "$5.0M",
      date: "January 2025",
      investors: ["Venture Capital Partners", "Global Tech Fund"],
      valuation: "$25M",
      use: "Product Development, Market Expansion",
    },
    {
      round: "Round 2 Funding",
      amount: "$1.2M",
      date: "June 2023",
      investors: ["Angel Investors Network", "Early Stage Fund"],
      valuation: "$6M",
      use: "MVP Development, Initial Operations",
    },
  ];

  const currentInvestors = [
    {
      name: "Global Tech Ventures",
      type: "VC Firm",
      investment: "$2.5M",
      description:
        "Leading venture capital firm focused on maritime technology and logistics innovation.",
      focus: "Infrastructure & Technology",
    },
    {
      name: "India Growth Fund",
      type: "Growth Investor",
      investment: "$1.5M",
      description:
        "Dedicated to supporting high-growth startups in the Indian technology sector.",
      focus: "Market Expansion",
    },
    {
      name: "Maritime Innovation Partners",
      type: "Strategic Investor",
      investment: "$1.0M",
      description:
        "Industry-focused investment group with deep expertise in maritime logistics.",
      focus: "Domain Expertise",
    },
  ];

  const projects = [
    {
      name: "Enterprise Dashboard",
      status: "Live",
      completion: "100%",
      investment: "$800K",
      description:
        "Advanced analytics and reporting platform for port operations management.",
      features: [
        "Real-time analytics",
        "Custom Reports",
        "Data Visualization",
        "Performance Metrics",
      ],
    },
    {
      name: "AI-Powered Cargo Tracking",
      status: "In Development",
      completion: "75%",
      investment: "$1.2M",
      description:
        "Machine learning-based cargo tracking and predictive analytics system.",
      features: [
        "ML Algorithms",
        "Real-time Tracking",
        "Predictive Insights",
        "Integration APIs",
      ],
    },
    {
      name: "IoT Port Sensors Network",
      status: "Pilot Phase",
      completion: "50%",
      investment: "$1.5M",
      description:
        "Internet of Things infrastructure for comprehensive port environment monitoring.",
      features: [
        "Sensor Network",
        "Data Collection",
        "Environmental Monitoring",
        "Automation",
      ],
    },
    {
      name: "Mobile Port Operations App",
      status: "Planning",
      completion: "20%",
      investment: "$600K",
      description:
        "Cross-platform mobile application for port staff and operators.",
      features: [
        "iOS/Android",
        "Offline Mode",
        "Real-time Notifications",
        "Mobile-First UX",
      ],
    },
  ];

  const investmentOpportunities = [
    {
      title: "Series B Funding",
      targetAmount: "$10M",
      timeline: "Q2 2025",
      purpose: "Scale operations across 50+ Indian ports",
      expectedROI: "4-5x in 5 years",
    },
    {
      title: "Strategic Partnership",
      targetAmount: "Flexible",
      timeline: "Ongoing",
      purpose: "Collaborate with shipping companies and port authorities",
      expectedROI: "Market penetration benefits",
    },
    {
      title: "Technology Licensing",
      targetAmount: "$500K - $2M",
      timeline: "Ongoing",
      purpose: "License maritime logistics platform to international markets",
      expectedROI: "Recurring revenue stream",
    },
  ];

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

  return (
    <div className="min-h-screen bg-white">
      <section
        ref={investorRef}
        className="relative pt-20 sm:pt-24 pb-12 sm:pb-16 bg-gradient-to-br from-brand-400 via-brand-500 to-cyber-500 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-brand-500/10 to-electric-500/10 animate-neural-network pointer-events-none z-20"></div>
        <div className="absolute inset-0 bg-circuit-pattern opacity-5 pointer-events-none z-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-30">
          <div
            className={`text-center transition-all duration-1000 ${
              investorVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <div className="inline-flex items-center bg-gradient-to-r from-brand-500/40 to-tech-500/40 text-white text-xs sm:text-sm font-medium px-3 sm:px-4 py-2 rounded-full mb-4 sm:mb-6 border border-brand-400/30 backdrop-blur-md shadow-lg shadow-brand-500/20">
              <DollarSign className="w-4 h-4 mr-2 animate-pulse" />
              Investor Relations
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight drop-shadow-lg">
              Investment{" "}
              <span className="text-cyan-300 font-extrabold">
                Opportunities
              </span>
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-gray-100 mb-6 sm:mb-8 leading-relaxed drop-shadow-md font-medium max-w-3xl mx-auto px-2 sm:px-0">
              PORTLINKS INDIA is at the forefront of maritime technology
              revolution. Join us in transforming India's port operations.
            </p>
          </div>
        </div>
      </section>

      {/* Funding Summary */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-enterprise-900 mb-12 text-center">
            Funding & Valuation
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16">
            <div className="bg-gradient-to-br from-brand-50 to-brand-100 rounded-2xl p-8 border border-brand-200">
              <div className="flex items-center mb-4">
                <DollarSign className="w-8 h-8 text-brand-600 mr-3" />
                <h3 className="text-xl font-bold text-enterprise-800">
                  Total Funding
                </h3>
              </div>
              <p className="text-4xl font-bold text-brand-600 mb-2">$6.2M</p>
              <p className="text-enterprise-600">Across 2 funding rounds</p>
            </div>

            <div className="bg-gradient-to-br from-cyber-50 to-cyber-100 rounded-2xl p-8 border border-cyber-200">
              <div className="flex items-center mb-4">
                <TrendingUp className="w-8 h-8 text-cyber-600 mr-3" />
                <h3 className="text-xl font-bold text-enterprise-800">
                  Current Valuation
                </h3>
              </div>
              <p className="text-4xl font-bold text-cyber-600 mb-2">$25M</p>
              <p className="text-enterprise-600">As of January 2025</p>
            </div>

            <div className="bg-gradient-to-br from-electric-50 to-neon-100 rounded-2xl p-8 border border-electric-200">
              <div className="flex items-center mb-4">
                <Users className="w-8 h-8 text-electric-600 mr-3" />
                <h3 className="text-xl font-bold text-enterprise-800">
                  Active Investors
                </h3>
              </div>
              <p className="text-4xl font-bold text-electric-600 mb-2">3+</p>
              <p className="text-enterprise-600">
                Strategic & Growth Investors
              </p>
            </div>
          </div>

          {/* Funding Rounds */}
          <div className="space-y-6 px-4 sm:px-0">
            {fundingHistory.map((round, index) => (
              <div
                key={index}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 sm:p-8 hover:border-brand-300 transition-all duration-300 hover-lift"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                  <div>
                    <div className="flex items-center mb-4">
                      <h3 className="text-2xl font-bold text-enterprise-800">
                        {round.round}
                      </h3>
                      <span className="ml-4 bg-brand-100 text-brand-700 px-3 py-1 rounded-full text-sm font-semibold">
                        {round.date}
                      </span>
                    </div>
                    <p className="text-4xl font-bold text-brand-600 mb-4">
                      {round.amount}
                    </p>
                    <div className="space-y-2">
                      <p className="text-enterprise-600">
                        <strong>Use of Funds:</strong> {round.use}
                      </p>
                      <p className="text-enterprise-600">
                        <strong>Valuation:</strong> {round.valuation}
                      </p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-enterprise-800 mb-4">
                      Investors
                    </h4>
                    <ul className="space-y-3">
                      {round.investors.map((investor, i) => (
                        <li key={i} className="flex items-start">
                          <CheckCircle className="w-5 h-5 text-brand-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-enterprise-600">
                            {investor}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Current Investors */}
      <section className="py-20 bg-gradient-to-br from-brand-50 to-cyber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-enterprise-900 mb-12 text-center">
            Our Investors
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {currentInvestors.map((investor, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl p-6 sm:p-8 border border-gray-200 hover:border-brand-300 transition-all duration-300 hover-lift ${
                  investorVisible
                    ? `opacity-100 animate-fade-in-up animate-delay-${(index + 1) * 100}`
                    : "opacity-0"
                }`}
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-brand-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-brand-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-bold text-enterprise-800">
                      {investor.name}
                    </h3>
                    <p className="text-sm text-brand-600">{investor.type}</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-brand-600 mb-3">
                  {investor.investment}
                </p>
                <p className="text-enterprise-600 mb-4">
                  {investor.description}
                </p>
                <div className="pt-4 border-t border-gray-200">
                  <span className="inline-block bg-brand-100 text-brand-700 text-xs font-semibold px-3 py-1 rounded-full">
                    {investor.focus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects & Use of Funds */}
      <section ref={projectsRef} className="py-20 bg-white" id="projects">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-enterprise-900 mb-12 text-center">
            Projects
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            {projects.map((project, index) => (
              <div
                key={index}
                className={`bg-white border-2 border-gray-200 rounded-xl p-6 sm:p-8 hover:border-brand-300 transition-all duration-300 hover-lift ${
                  projectsVisible
                    ? `opacity-100 animate-fade-in-up animate-delay-${(index + 1) * 100}`
                    : "opacity-0"
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-enterprise-800">
                      {project.name}
                    </h3>
                    <p className="text-enterprise-600 mt-1">
                      {project.description}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ml-4 ${
                      project.status === "Live"
                        ? "bg-green-100 text-green-800"
                        : project.status === "In Development"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <div className="mb-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-semibold text-enterprise-700">
                      Progress
                    </span>
                    <span className="text-sm font-bold text-brand-600">
                      {project.completion}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-brand-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: project.completion }}
                    ></div>
                  </div>
                </div>

                <p className="text-lg font-bold text-brand-600 mb-4">
                  Investment: {project.investment}
                </p>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-enterprise-700">
                    Key Features:
                  </p>
                  <ul className="space-y-2">
                    {project.features.map((feature, i) => (
                      <li
                        key={i}
                        className="flex items-center text-sm text-enterprise-600"
                      >
                        <CheckCircle className="w-4 h-4 text-brand-500 mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investment Opportunities */}
      <section className="py-20 bg-gradient-to-br from-brand-50 to-cyber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-enterprise-900 mb-12 text-center">
            Investment Opportunities
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {investmentOpportunities.map((opp, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 sm:p-8 border border-gray-200 hover:border-brand-300 transition-all duration-300 hover-lift"
              >
                <h3 className="text-xl font-bold text-enterprise-800 mb-4">
                  {opp.title}
                </h3>

                <div className="space-y-4 mb-6">
                  <div>
                    <p className="text-sm text-enterprise-600">Target Amount</p>
                    <p className="text-2xl font-bold text-brand-600">
                      {opp.targetAmount}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-enterprise-600">Timeline</p>
                    <p className="font-semibold text-enterprise-800">
                      {opp.timeline}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-enterprise-600">Purpose</p>
                    <p className="text-enterprise-700">{opp.purpose}</p>
                  </div>
                  <div>
                    <p className="text-sm text-enterprise-600">Expected ROI</p>
                    <p className="font-semibold text-brand-600">
                      {opp.expectedROI}
                    </p>
                  </div>
                </div>

                <Button className="w-full bg-brand-500 hover:bg-brand-600 text-white">
                  Learn More
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
