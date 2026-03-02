import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  endOfMonth,
  format,
  isWithinInterval,
  parseISO,
  startOfMonth,
} from "date-fns";
import {
  BarChart2,
  Calendar,
  DollarSign,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getSales } from "../store/storage";

export default function ReportsPage() {
  const sales = getSales();
  const today = new Date();
  const firstDayOfMonth = startOfMonth(today).toISOString().split("T")[0];

  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [endDate, setEndDate] = useState(today.toISOString().split("T")[0]);

  // P&L for date range
  const pnl = useMemo(() => {
    const filtered = sales.filter(
      (s) => s.date >= startDate && s.date <= endDate,
    );
    const revenue = filtered.reduce((sum, s) => sum + s.totalRevenue, 0);
    const cost = filtered.reduce((sum, s) => sum + s.totalCost, 0);
    const profit = revenue - cost;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    return { revenue, cost, profit, margin, count: filtered.length };
  }, [sales, startDate, endDate]);

  // Best selling medicines
  const bestSellers = useMemo(() => {
    const medMap = new Map<
      number,
      { name: string; qtySold: number; revenue: number }
    >();
    for (const sale of sales) {
      for (const item of sale.items) {
        const existing = medMap.get(item.medicineId);
        if (existing) {
          existing.qtySold += item.quantity;
          existing.revenue += item.quantity * item.unitPrice;
        } else {
          medMap.set(item.medicineId, {
            name: item.medicineName,
            qtySold: item.quantity,
            revenue: item.quantity * item.unitPrice,
          });
        }
      }
    }
    return Array.from(medMap.values())
      .sort((a, b) => b.qtySold - a.qtySold)
      .slice(0, 10);
  }, [sales]);

  // Monthly summary
  const monthlySummary = useMemo(() => {
    const monthMap = new Map<
      string,
      { revenue: number; cost: number; profit: number; count: number }
    >();
    for (const sale of sales) {
      const month = sale.date.substring(0, 7); // YYYY-MM
      const existing = monthMap.get(month);
      if (existing) {
        existing.revenue += sale.totalRevenue;
        existing.cost += sale.totalCost;
        existing.profit += sale.totalProfit;
        existing.count++;
      } else {
        monthMap.set(month, {
          revenue: sale.totalRevenue,
          cost: sale.totalCost,
          profit: sale.totalProfit,
          count: 1,
        });
      }
    }
    return Array.from(monthMap.entries())
      .map(([month, data]) => ({
        month,
        label: format(parseISO(`${month}-01`), "MMM yyyy"),
        ...data,
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [sales]);

  // Chart for best sellers
  const chartData = bestSellers.slice(0, 6).map((m) => ({
    name: m.name.length > 15 ? `${m.name.substring(0, 14)}…` : m.name,
    qty: m.qtySold,
    revenue: m.revenue,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          Reports & Analytics
        </h2>
        <p className="text-sm text-muted-foreground">
          Financial insights and performance metrics
        </p>
      </div>

      {/* Date range filter */}
      <div className="flex flex-wrap gap-3 rounded-xl border border-border bg-card p-4 shadow-xs">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            Date Range:
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-sm">From</Label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-8 text-sm w-36"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-sm">To</Label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-8 text-sm w-36"
          />
        </div>
      </div>

      {/* P&L Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border shadow-xs">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Revenue
                </p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  ${pnl.revenue.toFixed(2)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {pnl.count} sales
                </p>
              </div>
              <div className="rounded-xl bg-primary/10 p-2.5">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-xs">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Cost
                </p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  ${pnl.cost.toFixed(2)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Cost of goods sold
                </p>
              </div>
              <div className="rounded-xl bg-orange-50 p-2.5">
                <ShoppingCart className="h-5 w-5 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-xs">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Net Profit
                </p>
                <p
                  className={`mt-1 text-2xl font-bold ${pnl.profit >= 0 ? "text-green-600" : "text-destructive"}`}
                >
                  ${pnl.profit.toFixed(2)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {pnl.margin.toFixed(1)}% margin
                </p>
              </div>
              <div
                className={`rounded-xl p-2.5 ${pnl.profit >= 0 ? "bg-green-50" : "bg-destructive/10"}`}
              >
                {pnl.profit >= 0 ? (
                  <TrendingUp className="h-5 w-5 text-green-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-destructive" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-xs">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Avg. Sale Value
                </p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  $
                  {pnl.count > 0
                    ? (pnl.revenue / pnl.count).toFixed(2)
                    : "0.00"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Per transaction
                </p>
              </div>
              <div className="rounded-xl bg-secondary p-2.5">
                <BarChart2 className="h-5 w-5 text-secondary-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Best sellers chart */}
        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Best Selling Medicines (All Time)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                No sales data
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={chartData}
                  margin={{ top: 5, right: 10, left: -15, bottom: 50 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.90 0.025 155)"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    angle={-30}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid oklch(0.90 0.025 155)",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="qty"
                    name="Units Sold"
                    fill="oklch(0.48 0.165 155)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Best sellers table */}
        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top Medicines by Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="pb-2 pr-3">#</th>
                    <th className="pb-2 pr-3">Medicine</th>
                    <th className="pb-2 pr-3 text-right">Qty Sold</th>
                    <th className="pb-2 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {bestSellers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-muted-foreground"
                      >
                        No data
                      </td>
                    </tr>
                  ) : (
                    bestSellers.map((m, i) => (
                      <tr
                        key={m.name}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-2.5 pr-3 text-muted-foreground font-medium">
                          {i + 1}
                        </td>
                        <td className="py-2.5 pr-3 font-medium truncate max-w-[160px]">
                          {m.name}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-bold text-primary">
                          {m.qtySold}
                        </td>
                        <td className="py-2.5 text-right font-semibold">
                          ${m.revenue.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly summary */}
      <Card className="border-border shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="h-4 w-4 text-primary" />
            Monthly Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          {monthlySummary.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No monthly data available
            </div>
          ) : (
            <>
              <div className="mb-4">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={monthlySummary}
                    margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="oklch(0.90 0.025 155)"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip
                      formatter={(value: number) => [
                        `$${value.toFixed(2)}`,
                        "",
                      ]}
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid oklch(0.90 0.025 155)",
                        fontSize: 12,
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="revenue"
                      name="Revenue"
                      fill="oklch(0.48 0.165 155)"
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="cost"
                      name="Cost"
                      fill="oklch(0.78 0.12 130)"
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="profit"
                      name="Profit"
                      fill="oklch(0.62 0.145 175)"
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                      <th className="pb-2 pr-4">Month</th>
                      <th className="pb-2 pr-4 text-right">Sales</th>
                      <th className="pb-2 pr-4 text-right">Revenue</th>
                      <th className="pb-2 pr-4 text-right">Cost</th>
                      <th className="pb-2 text-right">Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {monthlySummary.map((m) => (
                      <tr
                        key={m.month}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-2.5 pr-4 font-medium">{m.label}</td>
                        <td className="py-2.5 pr-4 text-right text-muted-foreground">
                          {m.count}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-semibold">
                          ${m.revenue.toFixed(2)}
                        </td>
                        <td className="py-2.5 pr-4 text-right text-muted-foreground">
                          ${m.cost.toFixed(2)}
                        </td>
                        <td className="py-2.5 text-right font-bold text-green-600">
                          ${m.profit.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
