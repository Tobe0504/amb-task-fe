"use client";

import type { PropsWithChildren } from "react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Nav } from "@/components/layout/nav";
import { cn } from "@/lib/utils";

export function AppShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const showNav = !["/", "/login", "/register"].includes(pathname);
  const isMessagesPage = pathname.startsWith("/messages");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!showNav) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Nav
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCollapsedChange={setCollapsed}
        onMobileOpenChange={setMobileOpen}
      />
      <main
        className={cn(
          "pt-20 transition-[padding] duration-300 lg:pt-6",
          collapsed ? "lg:pl-[6rem]" : "lg:pl-[17rem]",
        )}
      >
        <div
          className={cn(
            "mx-auto w-full px-4 pb-8 lg:px-8",
            isMessagesPage ? "max-w-none" : "max-w-6xl",
          )}
        >
          <div className="alive-enter">{children}</div>
        </div>
      </main>
    </div>
  );
}
