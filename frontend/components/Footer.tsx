"use client";
import { Bot } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-enterprise-800 text-white py-12">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 xs:gap-6 sm:gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-3 xs:mb-4">
              <div className="flex items-center justify-center h-10 w-10 xs:w-10 xs:h-10 bg-gradient-to-br from-brand-500 to-tech-500 rounded-lg animate-circuit-pulse">
                <Bot className="animate-pulse ease-linear h-6 w-6 xs:h-6  xs:w-6 text-white" />
              </div>
              <div>
                <h3 className="text-base xs:text-lg font-bold">
                  PORTLINKS INDIA
                </h3>
                <p className="text-xs xs:text-sm text-gray-300">
                  AI Maritime Solutions
                </p>
              </div>
            </div>
            <p className="text-sm xs:text-sm text-gray-300">
              Revolutionizing maritime supply chains with smart automation,
              real-time tracking and enterprise-grade logistics solutions.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-base xs:text-base mb-3 xs:mb-4">
              Platform
            </h4>
            <ul className="space-y-2 text-sm xs:text-sm text-gray-300">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Technology
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Security
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  API
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Status
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Sitemap
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-base xs:text-base mb-3 xs:mb-4">
              Company
            </h4>
            <ul className="space-y-2 text-sm xs:text-sm text-gray-300">
              <li>
                <a href="/about" className="hover:text-white transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Careers
                </a>
              </li>
              <li>
                <a
                  href="/investor"
                  className="hover:text-white transition-colors"
                >
                  Investor Connect
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  News
                </a>
              </li>
              <li>
                <a href="/blog" className="hover:text-white transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Documentation
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-base xs:text-base mb-3 xs:mb-4">
              Support & Legal
            </h4>
            <ul className="space-y-2 text-sm xs:text-sm text-gray-300">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Terms of Use
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Refund Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Cookie Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Data Security
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-6 xs:mt-8 pt-6 xs:pt-8 text-center text-sm xs:text-sm text-gray-300">
          <p>
            &copy; {new Date().getFullYear()} Port Links India. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
