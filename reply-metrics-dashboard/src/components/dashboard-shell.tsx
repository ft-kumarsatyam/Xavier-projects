"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { UserHeader } from "@/components/user-header";
import { SupportModal } from "@/components/support-modal";
import { DocsModal } from "@/components/docs-modal";
import { BarChart3, LayoutDashboard, Settings, Zap, Mail } from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  active?: boolean;
};

export function DashboardShell({
  children,
  active
}: {
  children: React.ReactNode;
  active?: "dashboard" | "metrics" | "settings";
}) {
  const pathname = usePathname();
  const [supportOpen, setSupportOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);

  // Auto-detect active based on pathname if not provided
  const detectedActive = active || (pathname === "/" ? "dashboard" : pathname === "/metrics" ? "metrics" : pathname === "/settings" ? "settings" : "dashboard");

  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/", icon: <LayoutDashboard className="h-4 w-4" />, active: detectedActive === "dashboard" },
    { label: "Live Metrics", href: "/metrics", icon: <BarChart3 className="h-4 w-4" />, active: detectedActive === "metrics" },
    { label: "Settings", href: "/settings", icon: <Settings className="h-4 w-4" />, active: detectedActive === "settings" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      <header className="sticky top-0 z-30 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                Reply Router
              </div>
              <h1 className="text-lg font-semibold leading-tight">Metrics Dashboard</h1>
            </div>
          </div>
          <UserHeader />
        </div>
        <nav className="mx-auto flex max-w-6xl gap-2 px-4 pb-3">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href as any}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-all duration-200 min-w-[120px] h-10",
                item.active 
                  ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-12 gap-4 px-4 py-6">
        <aside className="col-span-12 space-y-4 lg:col-span-3">
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="text-sm font-semibold text-foreground">Quick links</div>
            <div className="mt-3 space-y-2 text-sm text-muted-foreground">
              <Link href="/metrics" className="block rounded-md px-2 py-1.5 hover:bg-muted">
                View live metrics
              </Link>
              <Link href="/settings" className="block rounded-md px-2 py-1.5 hover:bg-muted">
                Stream settings
              </Link>
              <Link href="/team" className="block rounded-md px-2 py-1.5 hover:bg-muted">
                Team access
              </Link>
            </div>
          </div>
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="text-sm font-semibold text-foreground">Status</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Live WebSocket metrics, n8n pipeline, and Redis publish stream.
            </p>
          </div>
        </aside>

        <main className="col-span-12 space-y-6 lg:col-span-9">{children}</main>
      </div>

      <footer className="border-t bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>Reply Router • Live classification & routing dashboard</div>
            <div className="flex items-center gap-2">
              <Link 
                href="/status" 
                className="px-3 py-1.5 rounded-md text-sm hover:bg-muted hover:text-foreground transition-colors"
              >
                Status
              </Link>
              <button 
                onClick={() => setDocsOpen(true)} 
                className="px-3 py-1.5 rounded-md text-sm hover:bg-muted hover:text-foreground transition-colors"
              >
                Docs
              </button>
              <button 
                onClick={() => setSupportOpen(true)} 
                className="px-3 py-1.5 rounded-md text-sm hover:bg-muted hover:text-foreground transition-colors"
              >
                Support
              </button>
            </div>
          </div>
          <div className="text-center text-xs text-muted-foreground/80">
            Made with <span className="text-red-500">♥</span> by Satyam
          </div>
        </div>
      </footer>

      <SupportModal open={supportOpen} onOpenChange={setSupportOpen} />
      <DocsModal open={docsOpen} onOpenChange={setDocsOpen} />
    </div>
  );
}
