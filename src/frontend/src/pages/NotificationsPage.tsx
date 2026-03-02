import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  PackageOpen,
} from "lucide-react";
import { useMemo } from "react";
import { getMedicines } from "../store/storage";
import type { Medicine } from "../store/types";

function getDaysUntilExpiry(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(dateStr);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil(
    (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
}

type ExpiryAlert = {
  medicine: Medicine;
  days: number;
  type: "expired" | "critical" | "warning" | "notice";
};

type StockAlert = {
  medicine: Medicine;
  type: "out" | "critical" | "low";
};

export default function NotificationsPage() {
  const medicines = getMedicines();

  const { expiryAlerts, stockAlerts } = useMemo(() => {
    const expiryAlerts: ExpiryAlert[] = [];
    const stockAlerts: StockAlert[] = [];

    for (const med of medicines) {
      const days = getDaysUntilExpiry(med.expiryDate);

      if (days < 0) {
        expiryAlerts.push({ medicine: med, days, type: "expired" });
      } else if (days <= 7) {
        expiryAlerts.push({ medicine: med, days, type: "critical" });
      } else if (days <= 14) {
        expiryAlerts.push({ medicine: med, days, type: "warning" });
      } else if (days <= 30) {
        expiryAlerts.push({ medicine: med, days, type: "notice" });
      }

      if (med.quantity === 0) {
        stockAlerts.push({ medicine: med, type: "out" });
      } else if (med.quantity <= Math.ceil(med.reorderLevel * 0.5)) {
        stockAlerts.push({ medicine: med, type: "critical" });
      } else if (med.quantity <= med.reorderLevel) {
        stockAlerts.push({ medicine: med, type: "low" });
      }
    }

    expiryAlerts.sort((a, b) => a.days - b.days);
    stockAlerts.sort((a, b) => a.medicine.quantity - b.medicine.quantity);

    return { expiryAlerts, stockAlerts };
  }, [medicines]);

  const totalAlerts = expiryAlerts.length + stockAlerts.length;

  function getExpiryBadgeClass(type: ExpiryAlert["type"]) {
    switch (type) {
      case "expired":
        return "bg-destructive/10 text-destructive border-destructive/30";
      case "critical":
        return "bg-destructive/10 text-destructive border-destructive/30";
      case "warning":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "notice":
        return "bg-yellow-50 text-yellow-600 border-yellow-100";
    }
  }

  function getExpiryLabel(alert: ExpiryAlert): string {
    if (alert.days < 0) return `Expired ${Math.abs(alert.days)} day(s) ago`;
    if (alert.days === 0) return "Expires today!";
    return `Expires in ${alert.days} day(s)`;
  }

  function getStockBadgeClass(type: StockAlert["type"]) {
    switch (type) {
      case "out":
        return "bg-destructive/10 text-destructive border-destructive/30";
      case "critical":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "low":
        return "bg-yellow-50 text-yellow-600 border-yellow-100";
    }
  }

  function getStockLabel(alert: StockAlert): string {
    if (alert.medicine.quantity === 0) return "Out of stock!";
    return `${alert.medicine.quantity} left (min: ${alert.medicine.reorderLevel})`;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Notifications</h2>
          <p className="text-sm text-muted-foreground">
            Active alerts for your pharmacy inventory
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-card border border-border px-4 py-2.5 shadow-xs">
          <Bell className="h-5 w-5 text-primary" />
          <span className="font-bold text-2xl text-foreground">
            {totalAlerts}
          </span>
          <span className="text-sm text-muted-foreground">active alerts</span>
        </div>
      </div>

      {totalAlerts === 0 ? (
        <div className="rounded-xl border border-border bg-card p-16 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-green-500" />
          <h3 className="text-lg font-semibold text-foreground">All Clear!</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            No expiry or low stock alerts at this time. Your inventory is in
            great shape.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Expiry Alerts */}
          <Card className="border-border shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  Expiry Alerts
                </span>
                <Badge variant="secondary" className="text-xs">
                  {expiryAlerts.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {expiryAlerts.length === 0 ? (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-3 text-sm text-green-700">
                  <CheckCircle2 className="h-4 w-4" />
                  No expiry alerts
                </div>
              ) : (
                <div className="space-y-2">
                  {expiryAlerts.map((alert) => (
                    <div
                      key={alert.medicine.id}
                      className={`rounded-lg border px-4 py-3 ${getExpiryBadgeClass(alert.type)}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold truncate">
                            {alert.medicine.name}
                          </p>
                          <p className="text-xs opacity-80 mt-0.5">
                            {alert.medicine.category}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs font-bold">
                            {getExpiryLabel(alert)}
                          </p>
                          <p className="text-xs opacity-70 mt-0.5">
                            Exp: {alert.medicine.expiryDate}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-xs opacity-80">
                        <Clock className="h-3 w-3" />
                        <span>{alert.medicine.quantity} units in stock</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Low Stock Alerts */}
          <Card className="border-border shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <PackageOpen className="h-4 w-4 text-orange-500" />
                  Low Stock Alerts
                </span>
                <Badge variant="secondary" className="text-xs">
                  {stockAlerts.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stockAlerts.length === 0 ? (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-3 text-sm text-green-700">
                  <CheckCircle2 className="h-4 w-4" />
                  All medicines are adequately stocked
                </div>
              ) : (
                <div className="space-y-2">
                  {stockAlerts.map((alert) => {
                    const pct =
                      alert.medicine.reorderLevel > 0
                        ? Math.min(
                            100,
                            (alert.medicine.quantity /
                              alert.medicine.reorderLevel) *
                              100,
                          )
                        : 0;
                    return (
                      <div
                        key={alert.medicine.id}
                        className={`rounded-lg border px-4 py-3 ${getStockBadgeClass(alert.type)}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold truncate">
                              {alert.medicine.name}
                            </p>
                            <p className="text-xs opacity-80 mt-0.5">
                              {alert.medicine.category}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-xs font-bold">
                              {getStockLabel(alert)}
                            </p>
                          </div>
                        </div>
                        {/* Stock level bar */}
                        <div className="mt-2.5 h-1.5 w-full rounded-full bg-black/10">
                          <div
                            className="h-1.5 rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              background:
                                pct < 25
                                  ? "oklch(0.60 0.22 27)"
                                  : "oklch(0.65 0.18 45)",
                            }}
                          />
                        </div>
                        <p className="mt-1 text-xs opacity-60">
                          {pct.toFixed(0)}% of reorder level
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Summary stats */}
      {totalAlerts > 0 && (
        <div className="rounded-xl border border-border bg-muted/30 p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Alert Summary
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Expired",
                count: expiryAlerts.filter((a) => a.type === "expired").length,
                color: "text-destructive",
              },
              {
                label: "Critical (≤7d)",
                count: expiryAlerts.filter((a) => a.type === "critical").length,
                color: "text-destructive",
              },
              {
                label: "Warning (≤14d)",
                count: expiryAlerts.filter((a) => a.type === "warning").length,
                color: "text-yellow-600",
              },
              {
                label: "Out of Stock",
                count: stockAlerts.filter((a) => a.type === "out").length,
                color: "text-destructive",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-border bg-background p-3 text-center"
              >
                <p className={`text-xl font-bold ${stat.color}`}>
                  {stat.count}
                </p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
