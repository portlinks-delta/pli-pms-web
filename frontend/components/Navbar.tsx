"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu, X, Cpu, ChevronDown } from "lucide-react";
import ContactForm from "./ContactForm";
import { useSession } from "@/providers/SessionProvider";
import { NavUser } from "./nav-user";

// ── Types ──────────────────────────────────────────────────────────────────────
type NavSubItem = {
  name: string;
  href: string;
};

type NavCategory = {
  category: string;
  items: NavSubItem[];
};

type NavItem = {
  name: string;
  url: string;
  hasDropdown?: boolean;
  subItems?: NavCategory[];
};

// ── API shape ─────────────────────────────────────────────────────────────────
type RawNavChild = {
  title: string;
  url: string;
  children: RawNavChild[];
};

type RawNavItem = {
  title: string;
  url: string;
  children: RawNavChild[];
};

// ── Transformer ───────────────────────────────────────────────────────────────
function transformNavItems(raw: RawNavItem[]): NavItem[] {
  return raw.map((item): NavItem => {
    const hasDropdown = item.children.length > 0;

    if (!hasDropdown) {
      return { name: item.title, url: item.url };
    }

    const hasCategoryDepth = item.children.some((c) => c.children.length > 0);

    if (hasCategoryDepth) {
      const subItems: NavCategory[] = item.children.map((cat) => ({
        category: cat.title,
        items: cat.children.map((sub) => ({
          name: sub.title,
          href: sub.url,
        })),
      }));
      return { name: item.title, url: item.url, hasDropdown: true, subItems };
    } else {
      const subItems: NavCategory[] = [
        {
          category: item.title,
          items: item.children.map((sub) => ({
            name: sub.title,
            href: sub.url,
          })),
        },
      ];
      return { name: item.title, url: item.url, hasDropdown: true, subItems };
    }
  });
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function NavbarSkeleton() {
  return (
    <>
      {[100, 130, 80, 90, 70, 60, 50].map((w, i) => (
        <div
          key={i}
          className="h-8 rounded-lg bg-slate-100 animate-pulse"
          style={{ width: `${w}px` }}
        />
      ))}
    </>
  );
}

// ── Main Navbar ───────────────────────────────────────────────────────────────
export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [expandedMobileItems, setExpandedMobileItems] = useState<string[]>([]);
  const [expandedDesktopCategories, setExpandedDesktopCategories] = useState<string[]>([]);

  const { data: navigation = [], isLoading: navLoading } = useQuery({
    queryKey: ["navbar"],
    queryFn: async () => {
      const res = await apiClient("/api/navbar");
      if (!res.ok) throw new Error("Failed to fetch navbar");
      const data = await res.json();
      return transformNavItems(data.items ?? []);
    },
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const clickCountRef = useRef<{
    [key: string]: { count: number; timeout: NodeJS.Timeout | null };
  }>({});

  const { session } = useSession();

  // ── Scroll shadow ──
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ── Close dropdown on outside click ──
  useEffect(() => {
    if (!openDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (
        !t.closest("[data-dropdown-menu]") &&
        !t.closest("[data-dropdown-trigger]")
      ) {
        setOpenDropdown(null);
        setExpandedDesktopCategories([]);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [openDropdown]);

  // ── Close on route change ──
  useEffect(() => {
    setOpenDropdown(null);
    setIsMenuOpen(false);
    setExpandedMobileItems([]);
    setExpandedDesktopCategories([]);
  }, [pathname]);

  const scrollToElement = (hashId: string) => {
    const el = document.getElementById(hashId.replace("#", ""));
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNavigation = (href: string) => {
    if (href.startsWith("/")) {
      router.push(href);
    } else if (href.startsWith("#")) {
      if (pathname === "/") {
        setTimeout(() => scrollToElement(href), 100);
        window.location.hash = href;
      } else {
        router.push("/");
        setTimeout(() => scrollToElement(href), 500);
        window.location.hash = href;
      }
    } else {
      window.location.href = href;
    }
    setOpenDropdown(null);
    setIsMenuOpen(false);
  };

  // ── Single-click → toggle dropdown, double-click → navigate ──
  const handleDropdownClick = (itemName: string, itemUrl: string) => {
    if (!clickCountRef.current[itemName]) {
      clickCountRef.current[itemName] = { count: 0, timeout: null };
    }
    const cd = clickCountRef.current[itemName];
    if (cd.timeout) clearTimeout(cd.timeout);
    cd.count += 1;

    if (cd.count === 1) {
      cd.timeout = setTimeout(() => {
        setOpenDropdown((prev) => {
          if (prev === itemName) {
            setExpandedDesktopCategories([]);
            return null;
          }
          setExpandedDesktopCategories([]);
          return itemName;
        });
        cd.count = 0;
      }, 300);
    } else if (cd.count === 2) {
      clearTimeout(cd.timeout!);
      if (itemUrl.startsWith("/")) router.push(itemUrl);
      cd.count = 0;
    }
  };

  const isNavItemActive = (url: string) =>
    url === "/"
      ? pathname === "/"
      : pathname === url || pathname?.startsWith(url);

  const toggleMobileItem = (key: string) => {
    setExpandedMobileItems((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const toggleDesktopCategory = (key: string) => {
    setExpandedDesktopCategories((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${isScrolled
        ? "bg-white shadow-lg border-b border-gray-200"
        : "bg-white border-b border-gray-200"
        }`}
    >
      <div className="max-w-full mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 xl:px-16 relative z-10">
        <div className="flex justify-between items-center h-14 xs:h-16 md:h-16 lg:h-20 gap-2 lg:gap-3 xl:gap-4">

          {/* ── Logo ── */}
          <Link
            href="/"
            className="flex items-center space-x-2 group flex-shrink-0"
          >
            <div className="relative flex items-center justify-center w-8 xs:w-9 sm:w-10 md:w-12 h-8 xs:h-9 sm:h-10 md:h-12 bg-white rounded-lg xs:rounded-xl transition-all duration-300 group-hover:scale-110 overflow-hidden shadow-md">
              <div className="absolute inset-0 bg-circuit-pattern opacity-20" />
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2F48469a42ec7946aeb59ff97652b70dcb%2Ff1156c72f7cc425381406c9b2705bb2c?format=webp&width=800"
                alt="Portlinks Logo"
                className="h-5 xs:h-6 sm:h-8 md:h-[30px] w-6 xs:w-7 sm:w-[38px] md:w-[44px] relative z-10 transition-all duration-500 group-hover:scale-110 group-hover:brightness-110 group-hover:drop-shadow-lg"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-500/15 to-transparent -skew-x-12 opacity-0 group-hover:opacity-100 group-hover:animate-robotic-scan" />
              {/* Floating bubbles */}
              <div className="absolute top-1 right-1 w-0 h-0 bg-electric-400 rounded-full opacity-0 group-hover:w-2 group-hover:h-2 group-hover:opacity-60 group-hover:animate-float transition-all duration-300 group-hover:animate-pulse" />
              <div className="absolute top-2 right-3 w-0 h-0 bg-neon-400 rounded-full opacity-0 group-hover:w-1.5 group-hover:h-1.5 group-hover:opacity-40 transition-all duration-500 delay-100 group-hover:animate-float" style={{ animationDelay: "0.2s" }} />
              <div className="absolute bottom-1 left-1 w-0 h-0 bg-cyber-500 rounded-full opacity-0 group-hover:w-2.5 group-hover:h-2.5 group-hover:opacity-50 transition-all duration-700 delay-200 group-hover:animate-float group-hover:animate-bounce" />
              <div className="absolute top-0 right-0 w-0 h-0 bg-electric-400/20 rounded-full opacity-0 group-hover:w-8 group-hover:h-8 group-hover:opacity-20 transition-all duration-1000 delay-500 group-hover:animate-ping" />
              <div className="absolute bottom-0 left-0 w-0 h-0 bg-neon-400/20 rounded-full opacity-0 group-hover:w-6 group-hover:h-6 group-hover:opacity-30 transition-all duration-800 delay-700 group-hover:animate-ping" />
            </div>

            {/* Wordmark md+ */}
            <div className="hidden xs:block">
              <div className="flex items-center space-x-0.5 xs:space-x-1">
                <h1 className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-bold text-brand-500 group-hover:text-brand-600 transition-colors duration-300 whitespace-nowrap">
                  PORTLINKS INDIA
                </h1>
                <Cpu
                  className="w-2.5 h-2.5 md:w-3 md:h-3 lg:w-4 lg:h-4 text-brand-500 animate-circuit-pulse flex-shrink-0"
                  style={{ margin: "-1px 0 0 4px" }}
                />
              </div>
              <div className="hidden md:flex items-center space-x-1">
                <p className="text-xs text-enterprise-500">Complete IT Solutions</p>
                <div className="w-1 h-1 bg-electric-500 rounded-full animate-ping" />
              </div>
            </div>

            {/* Wordmark xs only */}
            <div className="block xs:hidden">
              <h1 className="text-base font-bold text-brand-500 group-hover:text-brand-600 transition-colors duration-300">
                PORTLINKS INDIA
              </h1>
              <p className="text-xs text-enterprise-500">Complete IT Solutions</p>
            </div>
          </Link>

          {/* ── Desktop Navigation ── */}
          <nav className="hidden xl:flex items-center space-x-1 xl:space-x-3 2xl:space-x-6 flex-wrap xl:flex-nowrap">
            {navLoading ? (
              <NavbarSkeleton />
            ) : (
              navigation.map((item) =>
                item.hasDropdown ? (
                  <div
                    key={item.name}
                    className="relative group"
                    data-dropdown-trigger
                  >
                    <div
                      onClick={() => handleDropdownClick(item.name, item.url)}
                      data-dropdown-trigger
                      className={`flex items-center transition-all duration-300 font-medium relative cursor-pointer px-1.5 xl:px-2 py-1 xl:py-2 rounded-lg hover:shadow-sm text-xs xl:text-sm whitespace-nowrap select-none ${isNavItemActive(item.url)
                        ? "text-brand-600 bg-brand-50"
                        : "text-enterprise-600 hover:text-brand-600 hover:bg-white"
                        }`}
                    >
                      <span>{item.name}</span>
                      <ChevronDown
                        className={`ml-0.5 xl:ml-1 h-3 xl:h-4 w-3 xl:w-4 transition-transform duration-200 ${openDropdown === item.name ? "rotate-180" : ""
                          }`}
                      />
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-600 transition-all duration-300 group-hover:w-full" />
                    </div>

                    {/* Dropdown panel */}
                    {openDropdown === item.name && (
                      <div
                        className="absolute top-full left-0 mt-2 w-72 xl:w-96 bg-white border border-brand-200 rounded-lg shadow-2xl z-50 max-h-[70vh] overflow-y-auto"
                        data-dropdown-menu
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          boxShadow:
                            "0 20px 50px rgba(65,90,169,0.15), 0 0 1px rgba(65,90,169,0.2)",
                        }}
                      >
                        {item.subItems?.map((category, ci) => {
                          const catKey = `${item.name}-${category.category}`;
                          const isExpanded = expandedDesktopCategories.includes(catKey);
                          return (
                            <div key={ci}>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleDesktopCategory(catKey);
                                }}
                                className="w-full text-left px-4 py-3 text-sm font-semibold text-brand-700 bg-gradient-to-r from-brand-50 to-blue-50 hover:from-brand-100 hover:to-blue-100 transition-all duration-300 border-l-4 border-l-brand-400 hover:shadow-md"
                              >
                                <div className="flex items-center justify-between">
                                  <span>{category.category}</span>
                                  <ChevronDown
                                    className={`h-4 w-4 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""
                                      }`}
                                  />
                                </div>
                              </button>
                              {isExpanded && (
                                <div className="bg-gradient-to-b from-white to-gray-50 border-b border-gray-100">
                                  {category.items.map((sub, si) => (
                                    <button
                                      key={si}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleNavigation(sub.href);
                                      }}
                                      className="block w-full text-left px-8 py-2 text-sm text-gray-600 hover:text-brand-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent transition-all duration-200 border-l-2 border-l-gray-300 hover:border-l-brand-500 before:content-['→'] before:mr-2 before:text-gray-400"
                                    >
                                      {sub.name}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.name}
                    href={item.url}
                    className={`transition-all duration-300 font-medium relative group px-1.5 xl:px-2 py-1 xl:py-2 rounded-lg hover:shadow-sm text-xs xl:text-sm whitespace-nowrap ${isNavItemActive(item.url)
                      ? "text-brand-600 bg-brand-50"
                      : "text-enterprise-600 hover:text-brand-600 hover:bg-white"
                      }`}
                  >
                    {item.name}
                    <span
                      className={`absolute -bottom-1 left-0 h-0.5 bg-brand-600 transition-all duration-300 ${isNavItemActive(item.url)
                        ? "w-0"
                        : "w-0 group-hover:w-full"
                        }`}
                    />
                  </Link>
                ),
              )
            )}
          </nav>

          {/* ── Desktop right actions ── */}
          <div className="hidden xl:flex items-center gap-1 xl:gap-2 flex-shrink-0">
            <ContactForm />
            {session ? (
              <NavUser />
            ) : (
              <Link href="/login">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-brand-600 text-brand-600 hover:bg-brand-600 hover:text-white transition-all duration-300 hover:shadow-lg text-xs px-2 xl:px-3 py-1 xl:py-2 whitespace-nowrap"
                >
                  Log In
                </Button>
              </Link>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/investor")}
              className="border-brand-600 text-brand-600 hover:bg-brand-600 hover:text-white transition-all duration-300 hover:shadow-lg text-xs px-2 xl:px-3 py-1 xl:py-2 whitespace-nowrap"
            >
              Investor Connect
            </Button>
          </div>

          {/* ── Mobile menu button ── */}
          <div className="xl:hidden flex items-center gap-2">
            {/* Show ContactForm on sm+ in mobile bar */}
            <div className="hidden sm:block">
              <ContactForm />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-enterprise-600 p-1"
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>

        {/* ── Mobile Navigation Panel ── */}
        {isMenuOpen && (
          <div className="xl:hidden py-2 xs:py-3 sm:py-4 border-t border-gray-200 bg-white max-h-[calc(100vh-80px)] overflow-y-auto">
            <div className="flex flex-col space-y-1 xs:space-y-1.5 sm:space-y-2">
              {navLoading ? (
                <div className="space-y-2 px-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="h-10 rounded-lg bg-slate-100 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                navigation.map((item) =>
                  item.hasDropdown ? (
                    <div key={item.name}>
                      {/* Top-level item toggle */}
                      <div
                        onClick={() => toggleMobileItem(item.name)}
                        className={`flex items-center justify-between transition-all duration-300 font-medium px-3 py-2 rounded-md cursor-pointer text-sm ${isNavItemActive(item.url)
                          ? "text-brand-600 bg-brand-50"
                          : "text-enterprise-600 hover:text-brand-600 hover:bg-brand-50"
                          }`}
                      >
                        <span>{item.name}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${expandedMobileItems.includes(item.name)
                            ? "rotate-180"
                            : ""
                            }`}
                        />
                      </div>

                      {/* Categories */}
                      {expandedMobileItems.includes(item.name) && (
                        <div className="ml-4 mt-1 space-y-1 border-l border-gray-200 pl-3">
                          {item.subItems?.map((category, ci) => {
                            const catKey = `${item.name}-${category.category}`;
                            return (
                              <div key={ci}>
                                <button
                                  onClick={() => toggleMobileItem(catKey)}
                                  className="w-full text-left py-1.5 pr-2 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors duration-200"
                                >
                                  <div className="flex items-center justify-between">
                                    <span>{category.category}</span>
                                    <ChevronDown
                                      className={`h-3 w-3 transition-transform duration-200 ${expandedMobileItems.includes(catKey)
                                        ? "rotate-180"
                                        : ""
                                        }`}
                                    />
                                  </div>
                                </button>

                                {/* Sub-items */}
                                {expandedMobileItems.includes(catKey) && (
                                  <div className="mt-1 space-y-0.5">
                                    {category.items.map((sub, si) => (
                                      <button
                                        key={si}
                                        onClick={() => {
                                          handleNavigation(sub.href);
                                          setIsMenuOpen(false);
                                        }}
                                        className="block w-full text-left text-sm text-enterprise-500 hover:text-brand-600 transition-all duration-200 px-3 py-2 hover:bg-brand-50 rounded-md"
                                      >
                                        {sub.name}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      key={item.name}
                      onClick={() => {
                        handleNavigation(item.url);
                        setIsMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all duration-300 font-medium px-3 py-2 rounded-md text-sm ${isNavItemActive(item.url)
                        ? "text-brand-600 bg-brand-50"
                        : "text-enterprise-600 hover:text-brand-600 hover:bg-brand-50"
                        }`}
                    >
                      {item.name}
                    </button>
                  ),
                )
              )}

              {/* ── Mobile footer actions ── */}
              <div className="flex flex-col space-y-1.5 pt-3 border-t border-gray-200 px-1">
                <div className="sm:hidden w-full [&>button]:w-full [&>button]:justify-center">
                  <ContactForm />
                </div>
                {session ? (
                  <NavUser />
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      router.push("/login");
                      setIsMenuOpen(false);
                    }}
                    className="border-brand-600 text-brand-600 hover:bg-brand-600 hover:text-white w-full transition-all duration-300 text-xs sm:text-sm py-2"
                  >
                    Log In
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    router.push("/investor");
                    setIsMenuOpen(false);
                  }}
                  className="border-brand-600 text-brand-600 hover:bg-brand-600 hover:text-white w-full transition-all duration-300 hover:shadow-lg text-xs sm:text-sm py-2"
                >
                  Investor Connect
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}