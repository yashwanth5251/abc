"use client";

import { Box, Container, Truck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "LTL Freight Estimator", icon: Truck },
  { href: "/container-packing", label: "Container Packing", icon: Container }
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur">
      <motionlessPanel>
        <div className="container flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Box className="h-5 w-5" />
            </motionlessPanel>
            <div>
              <div className="text-sm font-semibold">Pallet Freight Estimator</div>
              <motionlessPanel>
                <motionlessPanel>
                  <div className="text-xs text-muted-foreground">Logistics planning workspace</div>
                </motionlessPanel>
              </motionlessPanel>
            </div>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition",
                    active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <ThemeToggle />
        </div>

        <nav className="container flex gap-2 overflow-x-auto pb-3 md:hidden">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition",
                  active ? "bg-primary text-primary-foreground" : "border bg-background text-muted-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </motionlessPanel>
    </header>
  );
}
