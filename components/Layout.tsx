"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider, } from "next-auth/react";
import React, { useState } from "react";
import Navbar from "./Navbar";
import ThemeSwitcher from "./ThemeSwitcher";
import { ThemeProvider } from "./ThemeProvider";
import RouteLoader from "./RouteLoader";
import { Session } from "next-auth";

const Layout = ({ children, session }: { children: React.ReactNode, session: Session | null }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <SessionProvider session={session}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <RouteLoader />
          <header className="bg-background/95 backdrop-blur-md border-b border-border w-full h-16 flex items-center fixed top-0 left-0 z-20">
            <Navbar session={session} />
          </header>
          <main className="flex-1 min-h-0 pt-16 overflow-y-auto">{children}</main>
          <ThemeSwitcher />
        </ThemeProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
};

export default Layout;
