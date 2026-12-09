import { Outlet, useRouterState } from "@tanstack/react-router";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { AppSidebar } from "./AppSidebar";
import { qaPageTitleForPath } from "./qaPageTitles";
import { type ReactNode } from "react";
// import { BootLoader } from "./BootLoader";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import type { NavigationSection } from "@/shared/config/navigation/types";

interface AppLayoutProps {
  navSections: NavigationSection[];
  sidebarFooter?: ReactNode;
}

export function AppLayout({ navSections, sidebarFooter }: AppLayoutProps) {
  // const [isSyncing, setIsSyncing] = useState(true);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // QA list pages show their title in the topbar beside the sidebar trigger
  // instead of an in-page title/description block (see qaPageTitles).
  const qaTitle = qaPageTitleForPath(pathname);

  // useEffect(() => {
  //   // Stall for 2.5 seconds while the animation plays out
  //   // In production, tie this to your `useQuery` loading state
  //   const timer = setTimeout(() => {
  //     setIsSyncing(false);
  //   }, 8000);

  //   return () => clearTimeout(timer);
  // }, []);

  // If still syncing, show the loading screen
  // if (isSyncing) {
  //   return <BootLoader />;
  // }
  return (
    <AnimateUIProvider>
      <SidebarProvider>
        <AppSidebar sections={navSections} footer={sidebarFooter} />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            {qaTitle ? (
              <h1 className="min-w-0 truncate text-base font-semibold tracking-tight text-foreground">
                {qaTitle}
              </h1>
            ) : null}
          </header>
          <div className="min-w-0 flex-1 p-4 md:p-6">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AnimateUIProvider>
  );
}
