"use client";
import { useState, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Navigation,
  Globe,
  Anchor,
  Ship,
  Container,
  Clock,
  Users,
  Warehouse,
  Building2,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Location {
  id: string;
  name: string;
  type: "Major" | "Minor" | "Private";
  coordinates: { x: number; y: number };
  details: {
    capacity: string;
    services: string[];
    status: "Active" | "Expanding" | "Planned";
    established: string;
  };
}

const locations: Location[] = [
  {
    id: "jnpt-mumbai",
    name: "JNPT, Mumbai",
    type: "Major",
    coordinates: { x: 72.8, y: 19.1 },
    details: {
      capacity: "5.5M TEU",
      services: ["Container Terminal", "Bulk Cargo", "RoRo"],
      status: "Active",
      established: "1989",
    },
  },
  {
    id: "mumbai-port-trust",
    name: "Mumbai Port Trust",
    type: "Major",
    coordinates: { x: 72.9, y: 18.9 },
    details: {
      capacity: "3.2M TEU",
      services: ["General Cargo", "Container", "Liquid Bulk"],
      status: "Active",
      established: "1873",
    },
  },
  {
    id: "mundra",
    name: "Mundra",
    type: "Private",
    coordinates: { x: 69.7, y: 22.8 },
    details: {
      capacity: "4.8M TEU",
      services: ["Container", "Bulk", "Energy"],
      status: "Expanding",
      established: "1998",
    },
  },
  {
    id: "navlakhi",
    name: "Navlakhi",
    type: "Minor",
    coordinates: { x: 69.9, y: 22.9 },
    details: {
      capacity: "1.2M TEU",
      services: ["Coastal Shipping", "Bulk Cargo"],
      status: "Active",
      established: "2001",
    },
  },
  {
    id: "pipavav",
    name: "Pipavav",
    type: "Minor",
    coordinates: { x: 69.5, y: 20.9 },
    details: {
      capacity: "1.8M TEU",
      services: ["Container", "Automobile", "General Cargo"],
      status: "Active",
      established: "1998",
    },
  },
];

const typeColors = {
  Major: "bg-brand-500 border-brand-600",
  Minor: "bg-cyber-500 border-cyber-600",
  Private: "bg-tech-500 border-tech-600",
};

const typeGlow = {
  Major: "shadow-brand-500/50",
  Minor: "shadow-cyber-500/50",
  Private: "shadow-tech-500/50",
};

const statusIcons = {
  Active: Clock,
  Expanding: Users,
  Planned: Navigation,
};

const typeIcons = {
  Major: Ship,
  Minor: Anchor,
  Private: Building2,
};

export default function GlobalPresenceMap() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(
    null,
  );
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [scrollPosition, setScrollPosition] = useState({ x: 0, y: 0 });

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - scrollPosition.x,
        y: e.clientY - scrollPosition.y,
      });
    },
    [scrollPosition],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;

      const newScrollPosition = {
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      };

      // Limit scroll bounds
      const maxScroll = 100;
      newScrollPosition.x = Math.max(
        -maxScroll,
        Math.min(maxScroll, newScrollPosition.x),
      );
      newScrollPosition.y = Math.max(
        -maxScroll,
        Math.min(maxScroll, newScrollPosition.y),
      );

      setScrollPosition(newScrollPosition);
    },
    [isDragging, dragStart],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <div className="inline-flex items-center bg-gradient-to-r from-brand-100 to-cyber-100 text-brand-700 text-sm font-medium px-4 py-2 rounded-full mb-6 hover:scale-105 transition-transform duration-300">
          <Globe className="w-4 h-4 mr-2 animate-spin-slow" />
          Global Maritime Network
        </div>
        <h2 className="text-3xl lg:text-5xl font-bold text-enterprise-900 mb-6">
          Our Presence At <span className="text-brand-600">Global</span> Stage
        </h2>
        <p className="text-xl text-enterprise-600 max-w-3xl mx-auto">
          Strategic port operations across India's major maritime hubs,
          delivering comprehensive logistics solutions with cutting-edge
          technology.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Interactive Map Section */}
        <div className="lg:col-span-2">
          <Card
            className="pt-4 pb-0 bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 shadow-2xl overflow-hidden relative group"
            style={{ marginBottom: "-5px" }}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-brand-500 rounded-lg flex items-center justify-center animate-pulse">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-enterprise-800">
                      Interactive Map View
                    </CardTitle>
                    <p className="text-sm text-enterprise-600">
                      Drag to pan • Click locations for details
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Badge
                    variant="secondary"
                    className="bg-brand-100 text-brand-700"
                  >
                    <MapPin className="w-3 h-3 mr-1" />
                    {locations.length} Locations
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {/* India Map Container */}
              <div
                ref={mapContainerRef}
                className={`relative bg-gradient-to-br from-blue-100 via-blue-50 to-green-50 overflow-hidden select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
                style={{ height: "541px", marginBottom: "-2px" }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
              >
                {/* Decorative Grid Pattern */}
                <div
                  className="absolute inset-0 bg-grid-pattern opacity-10"
                  style={{ top: "258px" }}
                ></div>

                {/* India Outline SVG */}
                <svg
                  viewBox="0 0 400 500"
                  className="absolute inset-0 w-full h-full transition-transform duration-100"
                  style={{
                    filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.1))",
                    top: "80px",
                    transform: `translate(${scrollPosition.x}px, ${scrollPosition.y}px)`,
                  }}
                >
                  {/* Simplified India outline */}
                  <path
                    d="M120 50 L280 50 L300 80 L320 120 L340 160 L350 200 L360 240 L350 280 L340 320 L320 360 L300 380 L280 400 L240 420 L200 430 L160 425 L120 415 L100 400 L90 380 L85 360 L80 340 L75 320 L70 300 L75 280 L80 260 L85 240 L90 220 L95 200 L100 180 L105 160 L110 140 L115 120 L120 100 L120 80 Z"
                    fill="url(#mapGradient)"
                    stroke="#334155"
                    strokeWidth="2"
                    className="animate-pulse"
                  />

                  {/* Gradient Definition */}
                  <defs>
                    <linearGradient
                      id="mapGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#e2e8f0" />
                      <stop offset="50%" stopColor="#f1f5f9" />
                      <stop offset="100%" stopColor="#cbd5e1" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Location Markers */}
                {locations.map((location) => {
                  const isHovered = hoveredLocation === location.id;
                  const isSelected = selectedLocation?.id === location.id;
                  const IconComponent = typeIcons[location.type];

                  return (
                    <div
                      key={location.id}
                      className={cn(
                        "absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 z-10",
                        isHovered || isSelected
                          ? "scale-150"
                          : "scale-100 hover:scale-125",
                      )}
                      style={{
                        left: `${(location.coordinates.x - 68) * 4.5}%`,
                        top: `${(location.coordinates.y - 8) * 6}%`,
                        transform: `translate(calc(-50% + ${scrollPosition.x}px), calc(-50% + ${scrollPosition.y}px)) ${isHovered || isSelected ? "scale(1.5)" : "scale(1)"}`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLocation(location);
                      }}
                      onMouseEnter={() => setHoveredLocation(location.id)}
                      onMouseLeave={() => setHoveredLocation(null)}
                    >
                      {/* Pulsing Ring Animation */}
                      <div
                        className={cn(
                          "absolute inset-0 rounded-full animate-ping",
                          typeColors[location.type],
                          "opacity-20",
                        )}
                      />

                      {/* Main Marker with Icon */}
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full border-2 shadow-lg relative z-10 animate-pulse flex items-center justify-center",
                          typeColors[location.type],
                          typeGlow[location.type],
                          isHovered || isSelected ? "shadow-xl" : "",
                        )}
                      >
                        <IconComponent className="w-4 h-4 text-white" />
                      </div>

                      {/* Location Label */}
                      {(isHovered || isSelected) && (
                        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-white rounded-lg px-3 py-2 shadow-lg border whitespace-nowrap animate-fade-in-up">
                          <p className="text-sm font-semibold text-enterprise-800">
                            {location.name}
                          </p>
                          <p className="text-xs text-enterprise-600">
                            {location.type} Port
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Connection Lines (Optional) */}
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none transition-transform duration-100"
                  style={{
                    top: "171px",
                    transform: `translate(${scrollPosition.x}px, ${scrollPosition.y}px)`,
                  }}
                >
                  {locations.map((location, index) => {
                    if (index === 0) return null;
                    const prevLocation = locations[index - 1];
                    return (
                      <line
                        key={`line-${location.id}`}
                        x1={`${(prevLocation.coordinates.x - 68) * 4.5}%`}
                        y1={`${(prevLocation.coordinates.y - 8) * 6}%`}
                        x2={`${(location.coordinates.x - 68) * 4.5}%`}
                        y2={`${(location.coordinates.y - 8) * 6}%`}
                        stroke="#94a3b8"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        opacity="0.3"
                        className="animate-pulse"
                      />
                    );
                  })}
                </svg>

                {/* Floating Stats */}
                <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-md rounded-lg p-3 shadow-lg border">
                  <div className="flex items-center space-x-2 text-sm">
                    <Ship className="w-4 h-4 text-brand-600" />
                    <span className="font-semibold text-enterprise-800">
                      16.5M TEU Total
                    </span>
                  </div>
                  <p className="text-xs text-enterprise-600 mt-1">
                    Combined capacity across all ports
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Location Details Panel */}
        <div className="space-y-6">
          {/* Legend */}
          <Card className="py-2 bg-white border-gray-200 shadow-lg">
            <CardHeader className="">
              <CardTitle className="text-lg font-bold text-enterprise-800 flex items-center">
                <Navigation className="w-5 h-5 mr-2 text-brand-600" />
                Port Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {locations.map((location) => {
                const IconComponent = typeIcons[location.type];
                return (
                  <div
                    key={location.id}
                    className="flex items-center space-x-3"
                  >
                    <IconComponent className="w-4 h-4 text-brand-600" />
                    <span className="text-sm font-medium text-enterprise-700">
                      {location.name}
                    </span>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Selected Location Details */}
          {selectedLocation ? (
            <Card className="py-4 bg-gradient-to-br from-brand-50 to-cyber-50 border-2 border-brand-200 shadow-xl animate-fade-in-up">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-lg border-2 flex items-center justify-center",
                        typeColors[selectedLocation.type],
                      )}
                    >
                      {(() => {
                        const IconComponent = typeIcons[selectedLocation.type];
                        return <IconComponent className="w-6 h-6 text-white" />;
                      })()}
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-enterprise-800">
                        {selectedLocation.name}
                      </CardTitle>
                      <Badge
                        className={cn(
                          "text-xs",
                          typeColors[selectedLocation.type],
                        )}
                      >
                        {selectedLocation.type} Port
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedLocation(null)}
                    className="text-enterprise-600 hover:text-enterprise-800"
                  >
                    ×
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center space-x-2 mb-2">
                      <Container className="w-4 h-4 text-brand-600" />
                      <span className="text-sm font-semibold text-enterprise-800">
                        Capacity
                      </span>
                    </div>
                    <p className="text-lg font-bold text-brand-600">
                      {selectedLocation.details.capacity}
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="w-4 h-4 text-cyber-600" />
                      <span className="text-sm font-semibold text-enterprise-800">
                        Status
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div
                        className={cn(
                          "w-2 h-2 rounded-full",
                          selectedLocation.details.status === "Active"
                            ? "bg-green-500"
                            : selectedLocation.details.status === "Expanding"
                              ? "bg-yellow-500"
                              : "bg-blue-500",
                        )}
                      />
                      <span className="text-sm font-medium text-enterprise-700">
                        {selectedLocation.details.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <h4 className="text-sm font-semibold text-enterprise-800 mb-2">
                    Services
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {selectedLocation.details.services.map((service) => (
                      <Badge
                        key={service}
                        variant="secondary"
                        className="text-xs bg-brand-100 text-brand-700"
                      >
                        {service}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <p className="text-sm text-enterprise-600">
                    <span className="font-semibold">Established:</span>{" "}
                    {selectedLocation.details.established}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-dashed border-slate-300">
              <CardContent className="p-8 text-center">
                <MapPin className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-600 mb-2">
                  Select a Location
                </h3>
                <p className="text-slate-500">
                  Click on any port marker to view detailed information
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
