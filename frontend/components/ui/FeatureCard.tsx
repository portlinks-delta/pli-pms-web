import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  gradient?: boolean;
  delay?: number;
}

export default function FeatureCard({
  icon: Icon,
  title,
  description,
  gradient = false,
  delay = 0,
}: FeatureCardProps) {
  const delayClass = delay > 0 ? `animate-delay-${delay}` : "";

  return (
    <Card
      className={`py-5 h-full group cursor-pointer hover-lift  animate-fade-in-up ${delayClass} ${
        gradient
          ? "bg-gradient-to-br from-brand-50 to-tech-50 border-brand-200 hover:from-brand-100 hover:to-tech-100"
          : " hover:bg-gradient-to-br hover:from-white hover:to-gray-50"
      } transition-all duration-500 ease-out`}
    >
      <CardHeader className="pb-6">
        <div
          className={`w-16 h-16 rounded-lg flex items-center justify-center mb-6 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${
            gradient
              ? "bg-white shadow-sm group-hover:shadow-md"
              : "bg-brand-50 group-hover:bg-brand-100"
          }`}
        >
          <Icon className="h-8 w-8 text-brand-600 transition-all duration-300 group-hover:text-brand-700" />
        </div>
        <CardTitle className="text-xl font-semibold text-enterprise-800 transition-colors duration-300 group-hover:text-brand-700">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <p className="text-base text-enterprise-600 leading-relaxed transition-colors duration-300 group-hover:text-enterprise-700 mb-4">
          {description}
        </p>
        {/* Subtle highlight bar that appears on hover */}
        <div className="w-0 h-1 bg-gradient-to-r from-brand-500 to-tech-500 transition-all duration-500 group-hover:w-full mt-4 rounded-full"></div>
      </CardContent>
    </Card>
  );
}
