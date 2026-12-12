import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { Sparkles } from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Keep live WebGL shader contexts bounded alongside page shader cards
// so Chromium never hits its per-document active WebGL context limit.
const MAX_LIVE_LIQUID_SHADERS = 3;
let activeLiquidShaderCount = 0;

export interface LiquidMetalButtonProps {
  label?: string;
  children?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  viewMode?: "text" | "icon";
  size?: "xs" | "sm" | "md";
  className?: string;
  buttonClassName?: string;
  coreClassName?: string;
  rimClassName?: string;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
}

export function LiquidMetalButton({
  label = "Get Started",
  children,
  onClick,
  href,
  target,
  rel,
  type = "button",
  disabled = false,
  viewMode = "text",
  size = "md",
  className,
  buttonClassName,
  coreClassName,
  rimClassName,
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
}: LiquidMetalButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [ripples, setRipples] = useState<
    Array<{ xPct: number; yPct: number; id: number }>
  >([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  const shaderMount = useRef<ShaderMount | null>(null);
  const acquiredShaderSlot = useRef(false);
  const triggerRef = useRef<HTMLElement>(null);
  const rippleId = useRef(0);

  useEffect(() => {
    const el = triggerRef.current;
    if (!el || disabled) {
      setIsNearViewport(false);
      return;
    }

    const checkVisibility = () => el.offsetWidth > 0 && el.offsetHeight > 0;

    if (typeof IntersectionObserver === "undefined") {
      setIsNearViewport(checkVisibility());
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        setIsNearViewport(entry.isIntersecting && checkVisibility());
      },
      { rootMargin: "140px" }
    );
    io.observe(el);

    const onResize = () => {
      if (!checkVisibility()) {
        setIsNearViewport(false);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [disabled]);

  const isFullWidth = Boolean(className?.includes("w-full"));

  useEffect(() => {
    if (disabled || !isNearViewport || isFullWidth) return;
    if (activeLiquidShaderCount >= MAX_LIVE_LIQUID_SHADERS) return;
    if (!shaderRef.current) return;

    let mounted = true;
    try {
      const mount = new ShaderMount(
        shaderRef.current,
        liquidMetalFragmentShader,
        {
          u_repetition: 4,
          u_softness: 0.5,
          u_shiftRed: 0.3,
          u_shiftBlue: 0.3,
          u_distortion: 0,
          u_contour: 0,
          u_angle: 45,
          u_scale: 8,
          u_shape: 1,
          u_offsetX: 0.1,
          u_offsetY: -0.1,
        },
        undefined,
        0.6,
        0,
        1,
        40000
      );
      if (mounted) {
        shaderMount.current = mount;
        activeLiquidShaderCount += 1;
        acquiredShaderSlot.current = true;
      } else {
        mount.dispose();
      }
    } catch {
      // Fall back silently to CSS animated metallic chrome bezel
    }

    return () => {
      mounted = false;
      if (shaderMount.current) {
        shaderMount.current.dispose();
        shaderMount.current = null;
      }
      if (acquiredShaderSlot.current) {
        activeLiquidShaderCount = Math.max(0, activeLiquidShaderCount - 1);
        acquiredShaderSlot.current = false;
      }
    };
  }, [disabled, isNearViewport]);

  const spawnRipple = (clientX?: number, clientY?: number) => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const hasCoords = typeof clientX === "number" && typeof clientY === "number" && clientX > 0;
    const xPct =
      hasCoords && rect.width > 0 ? ((clientX - rect.left) / rect.width) * 100 : 50;
    const yPct =
      hasCoords && rect.height > 0 ? ((clientY - rect.top) / rect.height) * 100 : 50;
    const id = rippleId.current++;
    setRipples((prev) => [...prev, { xPct, yPct, id }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (disabled || e.pointerType !== "mouse") return;
    setIsHovered(true);
    shaderMount.current?.setSpeed(1);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setIsPressed(false);
    shaderMount.current?.setSpeed(0.6);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (disabled) return;
    setIsPressed(true);
    shaderMount.current?.setSpeed(2.2);
    if (e.pointerType !== "mouse") {
      spawnRipple(e.clientX, e.clientY);
    }
  };

  const handlePointerUpOrCancel = () => {
    setIsPressed(false);
    shaderMount.current?.setSpeed(isHovered ? 1 : 0.6);
  };

  const handlePointerClick = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled) {
      e.preventDefault();
      return;
    }

    if (shaderMount.current) {
      shaderMount.current.setSpeed(2.4);
      window.setTimeout(() => {
        shaderMount.current?.setSpeed(isHovered ? 1 : 0.6);
      }, 300);
    }

    if (ripples.length === 0) {
      spawnRipple(e.clientX, e.clientY);
    }

    onClick?.(e);
  };

  const sizeClass =
    viewMode === "icon"
      ? "w-[46px] h-[46px] px-0"
      : size === "xs"
        ? "min-h-[44px] h-[44px] md:min-h-0 md:h-[30px] px-3.5 md:px-3 text-xs md:text-[11px] min-w-[44px] md:min-w-0"
        : size === "sm"
          ? "min-h-[44px] h-[44px] md:min-h-0 md:h-[38px] px-4 text-xs md:text-[11px] min-w-[108px]"
          : "min-h-[46px] h-[46px] px-6 text-xs min-w-[142px]";

  const contentNode =
    viewMode === "icon" ? (
      <Sparkles className="w-4 h-4 text-[#E6E2DC]" aria-hidden="true" />
    ) : (
      children ?? <span>{label}</span>
    );

  const shadowClass = isPressed
    ? "shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_1px_2px_rgba(0,0,0,0.3)]"
    : isHovered
      ? "shadow-[0_0_0_1px_rgba(0,0,0,0.4),0_12px_18px_-6px_rgba(0,0,0,0.22),0_4px_8px_rgba(0,0,0,0.16)]"
      : "shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_10px_16px_-8px_rgba(0,0,0,0.2),0_2px_6px_rgba(0,0,0,0.14)]";

  const sharedInteractiveClass = cn(
    "relative z-40 inline-flex items-center justify-center gap-2 rounded-full bg-transparent border-0 outline-none overflow-hidden whitespace-nowrap font-semibold uppercase tracking-[0.13em] text-[#EFECE6] hover:text-white transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-[#A07850] focus-visible:ring-offset-2",
    sizeClass,
    className?.includes("w-full") && "w-full",
    buttonClassName
  );

  return (
    <div
      className={cn(
        "group/lm relative inline-flex liquid-metal-perspective shrink-0",
        disabled && "opacity-60 pointer-events-none",
        className
      )}
    >
      <div
        className={cn(
          "relative inline-flex items-center justify-center rounded-full liquid-metal-stage",
          className?.includes("w-full") && "w-full",
          isPressed ? "translate-y-px scale-[0.965]" : "translate-y-0 scale-100",
          shadowClass
        )}
      >
        {/* Outer Liquid Metal Shader + Animated Metallic Bezel */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 rounded-full overflow-hidden",
            rimClassName ?? "liquid-metal-rim"
          )}
        >
          <div
            ref={shaderRef}
            className={cn(
              "liquid-metal-canvas absolute inset-0",
              isFullWidth && "hidden",
              rimClassName ? "opacity-35 mix-blend-overlay" : "opacity-45 mix-blend-overlay"
            )}
          />
        </div>

        {/* Inner Pill Surface + Specular Light Glint */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-[2px] rounded-full overflow-hidden transition-shadow duration-150",
            coreClassName ?? "liquid-metal-core",
            isPressed && "liquid-metal-core-pressed"
          )}
        >
          <div className="liquid-metal-glint" />
        </div>

        {/* Interactive Clickable Layer + Ripples */}
        {href ? (
          <a
            ref={triggerRef as React.RefObject<HTMLAnchorElement>}
            href={href}
            target={target}
            rel={rel}
            aria-label={ariaLabel}
            onClick={handlePointerClick}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            className={sharedInteractiveClass}
          >
            <span className="relative z-10 inline-flex items-center justify-center gap-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
              {contentNode}
            </span>
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 liquid-metal-ripple"
                style={{ left: `${ripple.xPct}%`, top: `${ripple.yPct}%` }}
              />
            ))}
          </a>
        ) : (
          <button
            ref={triggerRef as React.RefObject<HTMLButtonElement>}
            type={type}
            disabled={disabled}
            aria-label={ariaLabel || (viewMode === "icon" ? label : undefined)}
            aria-pressed={ariaPressed}
            onClick={handlePointerClick}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            className={sharedInteractiveClass}
          >
            <span className="relative z-10 inline-flex items-center justify-center gap-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
              {contentNode}
            </span>
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 liquid-metal-ripple"
                style={{ left: `${ripple.xPct}%`, top: `${ripple.yPct}%` }}
              />
            ))}
          </button>
        )}
      </div>
    </div>
  );
}
