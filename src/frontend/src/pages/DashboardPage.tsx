import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
import { format, isAfter, parseISO, subDays } from "date-fns";
import {
  AlertTriangle,
  Clock,
  DollarSign,
  PackageOpen,
  Pill,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getMedicines, getSales } from "../store/storage";

function getDaysFromNow(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
}

export default function DashboardPage() {
  const medicines = getMedicines();
  const sales = getSales();
  const today = new Date().toISOString().split("T")[0];

  const stats = useMemo(() => {
    const totalMedicines = medicines.length;
    const lowStock = medicines.filter(
      (m) => m.quantity <= m.reorderLevel,
    ).length;
    const expiringSoon = medicines.filter((m) => {
      const days = getDaysFromNow(m.expiryDate);
      return days >= 0 && days <= 30;
    }).length;
    const expired = medicines.filter(
      (m) => getDaysFromNow(m.expiryDate) < 0,
    ).length;
    const todayRevenue = sales
      .filter((s) => s.date === today)
      .reduce((sum, s) => sum + s.totalRevenue, 0);

    return { totalMedicines, lowStock, expiringSoon, expired, todayRevenue };
  }, [medicines, sales, today]);

  // Last 7 days sales chart
  const chartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      const dateStr = date.toISOString().split("T")[0];
      const daySales = sales.filter((s) => s.date === dateStr);
      return {
        date: format(date, "EEE"),
        revenue: daySales.reduce((sum, s) => sum + s.totalRevenue, 0),
        profit: daySales.reduce((sum, s) => sum + s.totalProfit, 0),
      };
    });
  }, [sales]);

  // Alerts
  const alerts = useMemo(() => {
    const items: Array<{
      type: "expired" | "expiring" | "lowstock";
      message: string;
      medicine: string;
    }> = [];
    for (const med of medicines) {
      const days = getDaysFromNow(med.expiryDate);
      if (days < 0) {
        items.push({
          type: "expired",
          message: `Expired ${Math.abs(days)} day(s) ago`,
          medicine: med.name,
        });
      } else if (days <= 30) {
        items.push({
          type: "expiring",
          message: `Expires in ${days} day(s)`,
          medicine: med.name,
        });
      }
      if (med.quantity <= med.reorderLevel) {
        items.push({
          type: "lowstock",
          message: `Only ${med.quantity} units left (min: ${med.reorderLevel})`,
          medicine: med.name,
        });
      }
    }
    return items.slice(0, 8);
  }, [medicines]);

  // Recent sales
  const recentSales = useMemo(() => {
    return [...sales]
      .sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return b.id - a.id;
      })
      .slice(0, 5);
  }, [sales]);

  const summaryCards = [
    {
      title: "Total Medicines",
      value: stats.totalMedicines,
      icon: Pill,
      color: "text-primary",
      bg: "bg-primary/10",
      sub: "In inventory",
    },
    {
      title: "Low Stock",
      value: stats.lowStock,
      icon: PackageOpen,
      color: "text-orange-500",
      bg: "bg-orange-50",
      sub: "Need restocking",
    },
    {
      title: "Expiring Soon",
      value: stats.expiringSoon + stats.expired,
      icon: AlertTriangle,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
      sub: "Within 30 days",
    },
    {
      title: "Today's Revenue",
      value: `$${stats.todayRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-50",
      sub: format(new Date(), "MMMM d, yyyy"),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.title}
              className="border-border shadow-xs hover:shadow-green-sm transition-shadow"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {card.title}
                    </p>
                    <p className="mt-1 text-3xl font-bold text-foreground">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {card.sub}
                    </p>
                  </div>
                  <div className={`rounded-xl p-3 ${card.bg}`}>
                    <Icon className={`h-6 w-6 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sales chart */}
        <Card className="lg:col-span-2 border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Sales Overview (Last 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={chartData}
                margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.48 0.165 155)"
                      stopOpacity={0.15}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.48 0.165 155)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.62 0.145 175)"
                      stopOpacity={0.15}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.62 0.145 175)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.90 0.025 155)"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(value: number) => [`$${value.toFixed(2)}`, ""]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid oklch(0.90 0.025 155)",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="oklch(0.48 0.165 155)"
                  strokeWidth={2}
                  fill="url(#colorRevenue)"
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  name="Profit"
                  stroke="oklch(0.62 0.145 175)"
                  strokeWidth={2}
                  fill="url(#colorProfit)"
                />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="h-2 w-4 rounded-full bg-primary inline-block" />
                Revenue
              </span>
              <span className="flex items-center gap-1">
                <span
                  className="h-2 w-4 rounded-full inline-block"
                  style={{ background: "oklch(0.62 0.145 175)" }}
                />
                Profit
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Alerts panel */}
        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                Active Alerts
              </span>
              <Link to="/notifications">
                <span className="text-xs font-normal text-primary hover:underline">
                  View all
                </span>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {alerts.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                <ShoppingCart className="mx-auto mb-2 h-8 w-8 opacity-30" />
                No active alerts
              </div>
            ) : (
              <div className="space-y-2">
                {alerts.map((alert) => (
                  <div
                    key={`${alert.type}-${alert.medicine}`}
                    className={`rounded-lg p-3 text-sm ${
                      alert.type === "expired"
                        ? "bg-destructive/10 text-destructive"
                        : alert.type === "expiring"
                          ? "bg-yellow-50 text-yellow-700"
                          : "bg-orange-50 text-orange-700"
                    }`}
                  >
                    <p className="font-medium truncate">{alert.medicine}</p>
                    <p className="text-xs opacity-80">{alert.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent sales */}
      <Card className="border-border shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-base">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Recent Sales
            </span>
            <Link to="/sales">
              <span className="text-xs font-normal text-primary hover:underline">
                View all
              </span>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentSales.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No sales recorded yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="pb-2 pr-4">Date</th>
                    <th className="pb-2 pr-4">Customer</th>
                    <th className="pb-2 pr-4">Items</th>
                    <th className="pb-2 pr-4 text-right">Revenue</th>
                    <th className="pb-2 text-right">Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentSales.map((sale) => (
                    <tr
                      key={sale.id}
                      className="hover:bg-muted/40 transition-colors"
                    >
                      <td className="py-2.5 pr-4 text-muted-foreground">
                        {format(parseISO(sale.date), "MMM d, yyyy")}
                      </td>
                      <td className="py-2.5 pr-4 font-medium">
                        {sale.customerName}
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">
                        {sale.items.length} item(s)
                      </td>
                      <td className="py-2.5 pr-4 text-right font-semibold text-foreground">
                        ${sale.totalRevenue.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-green-600">
                        ${sale.totalProfit.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
