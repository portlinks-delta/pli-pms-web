import { useState, useRef, useEffect } from "react";

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  placeholder?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
}

export default function OptimizedImage({
  src,
  alt,
  className = "",
  placeholder,
  width,
  height,
  priority = false,
  onError,
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority); // Load immediately if priority
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (priority || isInView) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "100px", // Start loading 100px before entering viewport
        threshold: 0.1,
      },
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      if (imgRef.current) {
        observer.unobserve(imgRef.current);
      }
    };
  }, [priority, isInView]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setHasError(true);
    if (onError) {
      onError(e);
    } else {
      // Set a default fallback
      const target = e.target as HTMLImageElement;
      const fallbackSrc =
        placeholder ||
        `https://via.placeholder.com/${width || 400}x${height || 300}/415AA9/ffffff?text=${encodeURIComponent(alt)}`;
      target.src = fallbackSrc;
    }
  };

  // Create optimized image URL with query parameters based on actual display size
  const getOptimizedSrc = () => {
    if (src.includes("unsplash.com")) {
      // Use actual display dimensions or fallback to reasonable defaults
      const displayWidth = width || 800;
      const displayHeight = height || 400;
      // Use 2x for high DPI displays but cap at reasonable limits
      const optimizedWidth = Math.min(displayWidth * 2, 1200);
      const optimizedHeight = Math.min(displayHeight * 2, 800);
      return `${src}&auto=format&fit=crop&w=${optimizedWidth}&h=${optimizedHeight}&q=75&fm=webp`;
    }

    if (src.includes("builder.io") || src.includes("cdn.builder.io")) {
      // Optimize Builder.io images with proper sizing
      const displayWidth = width || 800;
      const displayHeight = height || 400;
      // For small logos/icons, use exact dimensions to avoid waste
      const optimizedWidth =
        displayWidth < 100 ? displayWidth : Math.min(displayWidth * 2, 1200);
      const optimizedHeight =
        displayHeight < 100 ? displayHeight : Math.min(displayHeight * 2, 800);

      const url = new URL(src);
      url.searchParams.set("width", optimizedWidth.toString());
      url.searchParams.set("height", optimizedHeight.toString());
      url.searchParams.set("format", "webp");
      url.searchParams.set("quality", "75");
      return url.toString();
    }

    return src;
  };

  const optimizedSrc = getOptimizedSrc();

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Placeholder while loading */}
      {!isLoaded && !hasError && (
        <div
          className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse flex items-center justify-center"
          style={{
            aspectRatio: width && height ? `${width}/${height}` : undefined,
          }}
        >
          <div className="w-12 h-12 bg-gray-400/30 rounded-lg flex items-center justify-center">
            <svg
              className="w-6 h-6 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>
      )}

      {/* Actual image */}
      {isInView && (
        <img
          ref={imgRef}
          src={optimizedSrc}
          alt={alt}
          width={width}
          height={height}
          className={`transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } w-full h-full object-cover`}
          onLoad={handleLoad}
          onError={handleError}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      )}
    </div>
  );
}
