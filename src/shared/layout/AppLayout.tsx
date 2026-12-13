import { Outlet, useRouterState } from "@tanstack/react-router";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { AppSidebar } from "./AppSidebar";
import { pageTitleForPath } from "./pageTitles";
import { type ReactNode } from "react";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import type { NavigationSection } from "@/shared/config/navigation/types";

interface AppLayoutProps {
  navSections: NavigationSection[];
  sidebarFooter?: ReactNode;
}

export function AppLayout({ navSections, sidebarFooter }: AppLayoutProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // List pages show their title in the topbar beside the sidebar trigger
  // instead of an in-page title/description block (see pageTitles).
  const pageTitle = pageTitleForPath(pathname);

  return (
    <AnimateUIProvider>
      <SidebarProvider>
        <AppSidebar sections={navSections} footer={sidebarFooter} />
        <SidebarInset>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm"
          >
            Skip to Content
          </a>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            {pageTitle ? (
              <h1 className="min-w-0 truncate text-balance text-base font-semibold tracking-tight text-foreground">
                {pageTitle}
              </h1>
            ) : null}
          </header>
          <div id="main-content" tabIndex={-1} className="min-w-0 flex-1 p-4 md:p-6">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AnimateUIProvider>
  );
}
