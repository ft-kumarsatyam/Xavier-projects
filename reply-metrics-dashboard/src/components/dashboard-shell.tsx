import Link from "next/link";
import { cn } from "@/lib/utils";
import { UserHeader } from "@/components/user-header";
import { BarChart3, LayoutDashboard, Settings, Zap, Mail } from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  active?: boolean;
};

export function DashboardShell({
  children,
  active = "dashboard"
}: {
  children: React.ReactNode;
  active?: "dashboard" | "metrics" | "settings";
}) {
  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/", icon: <LayoutDashboard className="h-4 w-4" />, active: active === "dashboard" },
    { label: "Live Metrics", href: "/", icon: <BarChart3 className="h-4 w-4" />, active: active === "metrics" },
    { label: "Settings", href: "/", icon: <Settings className="h-4 w-4" />, active: active === "settings" }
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
        <nav className="mx-auto flex max-w-6xl gap-3 px-4 pb-3">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                item.active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-12 gap-4 px-4 py-6">
        <aside className="col-span-12 space-y-4 lg:col-span-3">
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="text-sm font-semibold text-foreground">Quick links</div>
            <div className="mt-3 space-y-2 text-sm text-muted-foreground">
              <Link href="/" className="block rounded-md px-2 py-1.5 hover:bg-muted">
                View live metrics
              </Link>
              <Link href="/" className="block rounded-md px-2 py-1.5 hover:bg-muted">
                Stream settings
              </Link>
              <Link href="/" className="block rounded-md px-2 py-1.5 hover:bg-muted">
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
            <div className="flex gap-3">
              <Link href="/" className="hover:text-foreground">
                Status
              </Link>
              <Link href="/" className="hover:text-foreground">
                Docs
              </Link>
              <Link href="/" className="hover:text-foreground">
                Support
              </Link>
            </div>
          </div>
          <div className="text-center text-xs text-muted-foreground/80">
            Made with <span className="text-red-500">♥</span> by Satyam
          </div>
        </div>
      </footer>
    </div>
  );
}
