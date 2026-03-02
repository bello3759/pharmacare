import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Outlet, useNavigate, useRouter } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import {
  BarChart2,
  Bell,
  ChevronRight,
  Cross,
  Download,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  ShoppingCart,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { clearSession, getMedicines, getSession } from "../../store/storage";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/inventory", label: "Inventory", icon: Pill },
  { path: "/sales", label: "Sales", icon: ShoppingCart },
  { path: "/customers", label: "Customers", icon: Users },
  { path: "/suppliers", label: "Suppliers", icon: Truck },
  { path: "/reports", label: "Reports", icon: BarChart2 },
  { path: "/export", label: "Export & Backup", icon: Download },
  { path: "/notifications", label: "Notifications", icon: Bell },
];

function getNotificationCount(): number {
  const medicines = getMedicines();
  const today = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(today.getDate() + 30);

  let count = 0;
  for (const med of medicines) {
    const expiry = new Date(med.expiryDate);
    if (expiry <= thirtyDaysFromNow) count++;
    if (med.quantity <= med.reorderLevel) count++;
  }
  return count;
}

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();
  const session = getSession();
  const notifCount = getNotificationCount();
  const currentPath = router.state.location.pathname;

  function handleLogout() {
    clearSession();
    navigate({ to: "/login" });
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setMobileOpen(false)}
          role="button"
          tabIndex={-1}
          aria-label="Close menu"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar transition-all duration-300 lg:relative lg:z-auto",
          sidebarOpen ? "w-64" : "w-16",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-sidebar-primary/20">
            <Cross className="h-5 w-5 text-sidebar-primary" />
          </div>
          {sidebarOpen && (
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold text-sidebar-foreground">
                PharmaCare
              </h1>
              <p className="truncate text-xs text-sidebar-foreground/60">
                Management System
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              const isNotif = item.path === "/notifications";

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-primary"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                    )}
                  >
                    <div className="relative flex-shrink-0">
                      <Icon
                        className={cn(
                          "h-5 w-5",
                          isActive && "text-sidebar-primary",
                        )}
                      />
                      {isNotif && notifCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                          {notifCount > 9 ? "9+" : notifCount}
                        </span>
                      )}
                    </div>
                    {sidebarOpen && (
                      <span className="truncate">{item.label}</span>
                    )}
                    {sidebarOpen && isActive && (
                      <ChevronRight className="ml-auto h-4 w-4 flex-shrink-0 text-sidebar-primary" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom: Toggle + User */}
        <div className="border-t border-sidebar-border p-3">
          {sidebarOpen && (
            <div className="mb-2 flex items-center gap-2 rounded-lg px-2 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-primary/20">
                <span className="text-sm font-bold text-sidebar-primary">
                  {session.username?.charAt(0).toUpperCase() || "A"}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-sidebar-foreground">
                  {session.username || "Admin"}
                </p>
                <p className="truncate text-xs text-sidebar-foreground/60">
                  Administrator
                </p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className={cn(
              "w-full text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              sidebarOpen ? "justify-start gap-2" : "justify-center",
            )}
          >
            <LogOut className="h-4 w-4" />
            {sidebarOpen && "Logout"}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top header */}
        <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-border bg-card px-4 shadow-xs">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
            {/* Desktop sidebar toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:flex"
            >
              <Menu className="h-5 w-5" />
            </Button>
            {/* Page title from current path */}
            <h2 className="text-lg font-semibold text-foreground">
              {navItems.find((n) => n.path === currentPath)?.label ||
                "PharmaCare"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications bell */}
            <Link to="/notifications">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {notifCount > 0 && (
                  <Badge className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive p-0 text-[10px] font-bold text-destructive-foreground">
                    {notifCount > 9 ? "9+" : notifCount}
                  </Badge>
                )}
              </Button>
            </Link>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <span className="text-sm font-bold text-primary">
                  {session.username?.charAt(0).toUpperCase() || "A"}
                </span>
              </div>
              <span className="text-sm font-medium text-foreground">
                {session.username || "Admin"}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-background p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
