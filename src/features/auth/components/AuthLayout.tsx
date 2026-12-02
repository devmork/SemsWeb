import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

const SCHOOL_LOGO_WHITE = "/assets/logos/dmc-logo-white.png";
const SCHOOL_LOGO_NORMAL = "/assets/logos/dmc-logo-normal.png";
const APP_LOGO = "/assets/logos/app-logo.png";

interface AuthLayoutProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
  /** Rendered below the form, typically the link to the other auth screen. */
  footer?: ReactNode;
  /** Query-level auth error, shown above the form. */
  error?: string | null | undefined;
  className?: string;
}

/**
 * Shared shell for every auth screen: brand content on the left, credential
 * fields on the right. Both LoginCard and SignupCard render through it.
 */
export function AuthLayout({
  title,
  description,
  children,
  footer,
  error,
  className,
}: AuthLayoutProps) {
  return (
    <div className={cn("flex min-h-svh w-full", className)}>
      {/* Left brand panel — plain dark surface (Cal.com: primary = near-black) */}
      <div className="relative hidden w-1/2 bg-primary text-primary-foreground lg:block">
        <div className="absolute inset-0 flex flex-col p-12">
          <div className="flex items-center gap-3">
            <img
              src={APP_LOGO}
              alt=""
              aria-hidden="true"
              width={200}
              height={200}
              className="size-9 shrink-0 object-contain"
            />
            <span className="text-xl font-semibold tracking-tight">SEMS</span>
          </div>

          <div className="flex flex-1 items-center justify-center py-6">
            <div className="relative size-44 xl:size-52">
              <img
                src={SCHOOL_LOGO_WHITE}
                alt="DMC College Foundation seal"
                width={200}
                height={200}
                className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)] dark:hidden"
              />
              <img
                src={SCHOOL_LOGO_NORMAL}
                alt=""
                aria-hidden="true"
                width={200}
                height={200}
                className="absolute inset-0 hidden h-full w-full object-contain dark:block"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="flex items-center gap-2 text-[11px] font-medium tracking-[0.25em] text-primary-foreground/70">
              <span className="h-px w-6 bg-primary-foreground/60" aria-hidden="true" />
              OFFICIAL SYSTEM
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-medium tracking-[0.22em] text-primary-foreground/75">
                TEACHER &amp; FACILITY EVALUATIONS
              </span>
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight xl:text-5xl">
                School Evaluation
                <br />
                <span className="text-brand-accent">Management System</span>
              </h1>
            </div>
            <div className="flex flex-col gap-0.5 pt-1">
              <p className="text-sm font-semibold">DMC College Foundation</p>
              <p className="text-xs text-primary-foreground/60">Dipolog City</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex min-w-0 flex-1 items-center justify-center bg-background p-6 pb-24">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          {children}

          {footer ? (
            <p className="text-center text-sm text-muted-foreground">{footer}</p>
          ) : null}

          <p className="text-center text-xs text-muted-foreground">
            Powered by CCS - Developers
          </p>
        </div>
      </div>
    </div>
  );
}
