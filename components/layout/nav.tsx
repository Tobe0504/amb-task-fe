"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Network,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ButtonLoader } from "@/components/ui/button-loader";
import { Separator } from "@/components/ui/separator";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type NavProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  onMobileOpenChange: (open: boolean) => void;
};

type NavLink = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const links: NavLink[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/people", label: "People", icon: Users },
  { href: "/connections", label: "Connections", icon: Network },
  { href: "/messages", label: "Messages", icon: MessageCircle },
];

export function Nav({ collapsed, mobileOpen, onCollapsedChange, onMobileOpenChange }: NavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await api.post<{ message: string }>("/api/auth/logout");
      toast.success("Logged out");
      onMobileOpenChange(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to log out");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const desktopNavWidthClass = collapsed ? "w-20" : "w-64";

  const NavItems = ({ compact, onNavigate }: { compact: boolean; onNavigate?: () => void }) => (
    <nav className="space-y-1.5 px-3 py-3">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            title={compact ? link.label : undefined}
            onClick={onNavigate}
            className={cn(
              "group flex h-10 items-center rounded-md px-3 text-sm text-muted-foreground transition-colors duration-200 hover:bg-secondary hover:text-foreground",
              isActive && "bg-secondary text-foreground",
              compact && "justify-center px-0",
            )}
          >
            <Icon className={cn("h-4 w-4", !compact && "mr-3")} />
            {!compact ? <span>{link.label}</span> : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 h-14 border-b bg-card/90 backdrop-blur lg:hidden">
        <div className="flex h-full items-center justify-between px-4">
          <Button variant="ghost" size="sm" onClick={() => onMobileOpenChange(true)}>
            <Menu className="h-4 w-4" />
          </Button>
          <Link href="/dashboard" className="text-sm font-semibold tracking-tight">
            Circle
          </Link>
          <div className="w-8" />
        </div>
      </header>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-foreground/25 backdrop-blur-[1px] lg:hidden"
          role="button"
          aria-label="Close menu"
          onClick={() => onMobileOpenChange(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-card transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <p className="text-sm font-semibold tracking-tight">Circle</p>
          <Button variant="ghost" size="sm" onClick={() => onMobileOpenChange(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <Separator />
        <NavItems compact={false} onNavigate={() => onMobileOpenChange(false)} />
        <div className="mt-auto px-3 pb-4">
          <Separator className="mb-3" />
          <Button variant="ghost" className="w-full justify-start" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? <ButtonLoader className="mr-3" /> : <LogOut className="mr-3 h-4 w-4" />}
            Logout
          </Button>
        </div>
      </aside>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-20 hidden flex-col border-r border-border/70 bg-card/90 backdrop-blur transition-[width] duration-300 lg:flex",
          desktopNavWidthClass,
        )}
      >
        <div className={cn("flex h-14 items-center", collapsed ? "justify-center px-2" : "justify-between px-3")}>
          {!collapsed ? (
            <Link href="/dashboard" className="px-2 text-sm font-semibold tracking-tight">
              Circle
            </Link>
          ) : null}
          <Button variant="ghost" size="sm" onClick={() => onCollapsedChange(!collapsed)}>
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
        <Separator />
        <NavItems compact={collapsed} />
        <div className="mt-auto px-3 pb-4">
          <Separator className="mb-3" />
          <Button
            variant="ghost"
            className={cn("w-full", collapsed ? "justify-center px-0" : "justify-start")}
            onClick={handleLogout}
            disabled={isLoggingOut}
            title={collapsed ? "Logout" : undefined}
          >
            {isLoggingOut ? (
              <ButtonLoader className={cn(collapsed ? "mr-0" : "mr-3")} />
            ) : (
              <LogOut className={cn("h-4 w-4", collapsed ? "mr-0" : "mr-3")} />
            )}
            {!collapsed ? "Logout" : null}
          </Button>
        </div>
      </aside>
    </>
  );
}
