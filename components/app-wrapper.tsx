'use client'

import { ThemeProvider } from "./theme-provider";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import LandingPage from "./landing-page";

export function AppWrapper({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  // Show loading state while checking authentication
  if (status === "loading") {
    return (
      <ThemeProvider defaultTheme="light">
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
        </div>
      </ThemeProvider>
    );
  }

  // Show landing page if not authenticated and not on auth pages
  if (!session && !pathname.startsWith('/auth')) {
    return (
      <ThemeProvider defaultTheme="light">
        <div className="min-h-screen bg-background text-foreground">
          <LandingPage />
        </div>
      </ThemeProvider>
    );
  }

  // Show the app if authenticated or on auth pages
  return (
    <ThemeProvider defaultTheme="light">
      <div className="min-h-screen bg-background text-foreground">
        {children}
      </div>
    </ThemeProvider>
  );
}