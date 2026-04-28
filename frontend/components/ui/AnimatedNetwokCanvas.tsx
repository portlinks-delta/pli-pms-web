"use client";
import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
  originX: number;
  originY: number;
  active: number;
  closest: Point[];
  circle: Circle;
}

interface Circle {
  pos: Point;
  radius: number;
  color: string;
  active: number;
  draw: () => void;
}

interface Target {
  x: number;
  y: number;
}

interface AnimatedNetworkCanvasProps {
  density?: "low" | "normal" | "high";
}

export default function AnimatedNetworkCanvas({
  density = "normal",
}: AnimatedNetworkCanvasProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>(0);
  const pointsRef = useRef<Point[]>([]);
  const targetRef = useRef<Target>({ x: 0, y: 0 });
  const animateHeaderRef = useRef(true);
  const isVisibleRef = useRef(true);
  const timeoutIdsRef = useRef<number[]>([]);
  const pointRafIdsRef = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Ensure animation can run on mount
    animateHeaderRef.current = true;

    let width: number = 0;
    let height: number = 0;
    let lastMouseMoveTime = 0;
    const mouseThrottle = 16; // ~60fps throttle

    function initCanvas() {
      if (!canvas || !container || !ctx) return;

      // Cache measurements to prevent forced reflows in animation loop
      width = container.clientWidth;
      height = container.clientHeight;

      canvas.width = width;
      canvas.height = height;

      targetRef.current = { x: width / 2, y: height / 2 };

      // Create points with enhanced visibility
      pointsRef.current = [];
      // Adjust spacing based on density prop - optimized for performance
      let spacingDivisor;
      switch (density) {
        case "low":
          spacingDivisor = 15.84; // Reduced density by ~30% total (10% + 20%)
          break;
        case "high":
          spacingDivisor = 24; // ~20% increase from 20
          break;
        case "normal":
        default:
          spacingDivisor = 18; // ~20% increase from 15
          break;
      }
      const spacing = Math.min(width, height) / spacingDivisor;

      for (let x = 0; x < width; x += spacing) {
        for (let y = 0; y < height; y += spacing) {
          const px = x + Math.random() * spacing;
          const py = y + Math.random() * spacing;
          const point: Partial<Point> = {
            x: px,
            originX: px,
            y: py,
            originY: py,
            active: 0,
            closest: [],
          };
          pointsRef.current.push(point as Point);
        }
      }

      // Find closest points for each point
      pointsRef.current.forEach((p1) => {
        const closest: Point[] = [];
        pointsRef.current.forEach((p2) => {
          if (p1 !== p2) {
            let placed = false;
            // Adjust connections based on density
            const maxConnections =
              density === "low" ? 4 : density === "high" ? 6 : 5;

            for (let k = 0; k < maxConnections; k++) {
              if (!placed) {
                if (!closest[k]) {
                  closest[k] = p2;
                  placed = true;
                }
              }
            }

            for (let k = 0; k < maxConnections; k++) {
              if (!placed) {
                if (getDistance(p1, p2) < getDistance(p1, closest[k])) {
                  closest[k] = p2;
                  placed = true;
                }
              }
            }
          }
        });
        p1.closest = closest;
      });

      // Create enhanced 3D circles for each point
      pointsRef.current.forEach((point) => {
        const circle: Circle = {
          pos: point,
          radius: 3 + Math.random() * 4, // Original size
          color: "rgba(14, 165, 233, 0.8)", // Original color
          active: 0,
          draw: function () {
            if (!this.active || !ctx) return;

            // Optimized: Use simpler drawing with fewer operations
            const baseRadius = this.radius;

            // Outer glow (simplified - single color with opacity)
            ctx.beginPath();
            ctx.arc(
              this.pos.x,
              this.pos.y,
              baseRadius * 2.5,
              0,
              2 * Math.PI,
              false,
            );
            ctx.fillStyle = `rgba(6, 182, 212, ${this.active * 0.36})`;
            ctx.fill();

            // Core circle (bright)
            ctx.beginPath();
            ctx.arc(this.pos.x, this.pos.y, baseRadius, 0, 2 * Math.PI, false);
            ctx.fillStyle = `rgba(14, 165, 233, ${this.active * 0.85})`;
            ctx.fill();

            // Center highlight
            ctx.beginPath();
            ctx.arc(
              this.pos.x,
              this.pos.y,
              baseRadius * 0.5,
              0,
              2 * Math.PI,
              false,
            );
            ctx.fillStyle = `rgba(255, 255, 255, ${this.active * 0.65})`;
            ctx.fill();
          },
        };
        point.circle = circle;
      });
    }

    function animate() {
      if (!ctx) {
        animationFrameRef.current = requestAnimationFrame(animate);
        return;
      }

      // Continue animation loop regardless of visibility - only skip drawing when not visible
      if (animateHeaderRef.current) {
        ctx.clearRect(0, 0, width, height);

        pointsRef.current.forEach((point) => {
          const distance = Math.abs(getDistance(targetRef.current, point));

          // Enhanced visibility with stronger activation zones
          if (distance < 6000) {
            point.active = 0.92; // Slightly more visible
            point.circle.active = 1.0;
          } else if (distance < 15000) {
            point.active = 0.75;
            point.circle.active = 0.85;
          } else if (distance < 30000) {
            point.active = 0.48;
            point.circle.active = 0.65;
          } else if (distance < 50000) {
            point.active = 0.24;
            point.circle.active = 0.35;
          } else {
            point.active = 0.08; // Slightly more visible background
            point.circle.active = 0.15;
          }

          drawLines(point, ctx);
          point.circle.draw();
        });
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    }

    function drawLines(point: Point, ctx: CanvasRenderingContext2D) {
      if (!point.active) return;

      point.closest.forEach((closestPoint) => {
        if (!closestPoint.active) return;

        const lineOpacity = Math.min(point.active, closestPoint.active);
        if (lineOpacity < 0.1) return;

        // Optimized: Single draw operation instead of 3
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(closestPoint.x, closestPoint.y);
        ctx.strokeStyle = `rgba(14, 165, 233, ${lineOpacity * 0.8})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      });
    }

    function getDistance(
      p1: { x: number; y: number },
      p2: { x: number; y: number },
    ) {
      return Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2);
    }

    function shiftPoint(point: Point) {
      if (!animateHeaderRef.current) return;

      const duration = 1000 + Math.random() * 2000;
      const targetX = point.originX - 50 + Math.random() * 100;
      const targetY = point.originY - 50 + Math.random() * 100;

      const startTime = Date.now();
      const startX = point.x;
      const startY = point.y;

      function animatePoint() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = easeInOutCirc(progress);

        point.x = startX + (targetX - startX) * easeProgress;
        point.y = startY + (targetY - startY) * easeProgress;

        if (progress < 1) {
          const rafId = requestAnimationFrame(animatePoint);
          pointRafIdsRef.current.push(rafId);
        } else {
          const timeoutId = window.setTimeout(
            () => shiftPoint(point),
            Math.random() * 1000,
          );
          timeoutIdsRef.current.push(timeoutId);
        }
      }

      animatePoint();
    }

    function easeInOutCirc(t: number): number {
      return t < 0.5
        ? (1 - Math.sqrt(1 - Math.pow(2 * t, 2))) / 2
        : (Math.sqrt(1 - Math.pow(-2 * t + 2, 2)) + 1) / 2;
    }

    // Cache container rect to avoid forced reflows in mousemove
    let containerRect = { left: 0, top: 0, bottom: 0 };

    function handleMouseMove(e: MouseEvent) {
      const now = Date.now();
      if (now - lastMouseMoveTime < mouseThrottle) return;
      lastMouseMoveTime = now;

      // Use cached rect instead of reading every time
      targetRef.current.x = e.clientX - containerRect.left;
      targetRef.current.y = e.clientY - containerRect.top;
    }

    function handleHeroMouseMove(e: MouseEvent) {
      const now = Date.now();
      if (now - lastMouseMoveTime < mouseThrottle) return;
      lastMouseMoveTime = now;

      // Check if mouse is within the hero section bounds (cached)
      if (e.clientY >= containerRect.top && e.clientY <= containerRect.bottom) {
        targetRef.current.x = e.clientX - containerRect.left;
        targetRef.current.y = e.clientY - containerRect.top;
      }
    }

    // Update cached rect only on resize using ResizeObserver (more efficient than resize events)
    function updateContainerRect() {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      containerRect = { left: rect.left, top: rect.top, bottom: rect.bottom };
    }

    function handleScroll() {
      const scrollY = window.scrollY;
      animateHeaderRef.current = scrollY < height;
    }

    function handleResize() {
      initCanvas();
    }

    // Initialize
    initCanvas();
    updateContainerRect();
    animate();

    // Start point animations
    pointsRef.current.forEach((point) => {
      setTimeout(() => shiftPoint(point), Math.random() * 2000);
    });

    // Use ResizeObserver instead of resize event (more efficient, triggers only when needed)
    const resizeObserver = new ResizeObserver(() => {
      initCanvas();
      updateContainerRect();
    });
    resizeObserver.observe(container);

    // Add event listeners
    canvas.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mousemove", handleHeroMouseMove, {
      passive: true,
    });
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Clear all pending timeouts
      timeoutIdsRef.current.forEach((id) => clearTimeout(id));
      timeoutIdsRef.current = [];
      // Clear all pending rAFs for point animations
      pointRafIdsRef.current.forEach((id) => cancelAnimationFrame(id));
      pointRafIdsRef.current = [];
      canvas.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mousemove", handleHeroMouseMove);
      window.removeEventListener("scroll", handleScroll);
      resizeObserver.disconnect();
    };
  }, [density]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden z-10"
      style={{ pointerEvents: "none" }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{
          background: "transparent",
          mixBlendMode: "screen",
          pointerEvents: "auto",
        }}
      />
    </div>
  );
}
