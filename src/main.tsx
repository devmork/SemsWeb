import "./index.css";
import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { setUnauthorizedHandler } from "@/shared/api/client";
import { useAuthStore } from "@/features/auth";
import { routeTree } from "./routeTree.gen";
import { SpeedInsights } from "@vercel/speed-insights/react";

const router = createRouter({ routeTree, context: { auth: undefined! } });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

setUnauthorizedHandler(() => {
  useAuthStore.getState().clearUser();
  if (window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
});

const rootElement = document.getElementById("root")!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <SpeedInsights />
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster position="top-center" richColors />
      </QueryClientProvider>
      <SpeedInsights />
    </StrictMode>,
  );
}
