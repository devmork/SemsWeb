import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

const SCHOOL_LOGO_WHITE = "/assets/logos/dmc-logo-white.png";
const BUILDING_IMAGE = "/backgrounds/dmc-building.webp";
const SCHOOL_NAME = "DMC College Foundation";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  /** Query-level auth error, shown above the form. */
  error?: string | null | undefined;
  className?: string;
}

/**
 * Shell for the sign-in screen: school brand panel on the left, credential
 * fields on the right. The left panel is clipped by a semi-S divider and shows
 * the school seal over the DMC building photo.
 */
export function AuthLayout({
  title,
  description,
  children,
  error,
  className,
}: AuthLayoutProps) {
  return (
    <div className={cn("flex min-h-svh w-full bg-background", className)}>
      {/* Semi-S divider. The revealed strip uses the same background as the
          form panel, so the two sides meet without a seam. */}
      <svg aria-hidden="true" className="pointer-events-none absolute size-0">
        <defs>
          <clipPath id="auth-panel-curve" clipPathUnits="objectBoundingBox">
            <path d="M0 0 H0.93 C0.93 0.14 0.99 0.24 0.975 0.36 C0.96 0.48 0.92 0.55 0.93 0.68 C0.94 0.80 0.95 0.90 0.93 1 H0 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Left: school seal over the building cover */}
      <div
        className="relative hidden w-1/2 overflow-hidden bg-primary p-12 text-primary-foreground lg:flex"
        style={{ clipPath: "url(#auth-panel-curve)" }}>
        <img
          src={BUILDING_IMAGE}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-primary/85 via-primary/70 to-primary"
        />
        <div className="relative z-10 flex h-full w-full flex-col">
          <div className="flex flex-1 items-center justify-center py-6">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="seal-glow absolute size-64 rounded-full xl:size-80"
              />
              <div
                aria-hidden="true"
                className="seal-glow seal-glow-late absolute size-80 rounded-full xl:size-96"
              />
              <img
                src={SCHOOL_LOGO_WHITE}
                alt={`${SCHOOL_NAME} seal`}
                width={200}
                height={200}
                className="relative size-48 object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)] xl:size-56"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right: sign-in panel */}
      <div className="flex min-w-0 flex-1 items-center justify-center bg-background p-6">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            <p className="text-sm font-medium text-muted-foreground">
              {description}
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          {children}

          <p className="text-center text-xs text-muted-foreground">
            Powered by CSS - Developers
          </p>
        </div>
      </div>
    </div>
  );
}
