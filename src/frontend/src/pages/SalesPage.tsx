import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { format, parseISO, startOfMonth, startOfWeek } from "date-fns";
import {
  Calendar,
  Minus,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  addSale,
  getCustomers,
  getMedicines,
  getSales,
} from "../store/storage";
import type { Customer, Medicine, Sale, SaleItem } from "../store/types";

type CartItem = SaleItem & { availableQty: number };

type DateFilter = "today" | "week" | "month" | "all";

export default function SalesPage() {
  const [tab, setTab] = useState<"new" | "history">("new");
  const [sales, setSales] = useState<Sale[]>(getSales);
  const medicines = getMedicines();
  const customers = getCustomers();

  // New sale state
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] =
    useState<string>("walkin");
  const [saleDate, setSaleDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);

  // History state
  const [historyFilter, setHistoryFilter] = useState<DateFilter>("today");
  const [historySearch, setHistorySearch] = useState("");

  function refreshSales() {
    setSales(getSales());
  }

  const filteredMedicines = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return medicines
      .filter(
        (m) =>
          m.quantity > 0 &&
          (m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            m.category.toLowerCase().includes(searchQuery.toLowerCase())),
      )
      .slice(0, 8);
  }, [medicines, searchQuery]);

  function addToCart(med: Medicine) {
    const exists = cart.find((c) => c.medicineId === med.id);
    if (exists) {
      if (exists.quantity >= med.quantity) {
        toast.error("Insufficient stock");
        return;
      }
      setCart(
        cart.map((c) =>
          c.medicineId === med.id ? { ...c, quantity: c.quantity + 1 } : c,
        ),
      );
    } else {
      setCart([
        ...cart,
        {
          medicineId: med.id,
          medicineName: med.name,
          quantity: 1,
          unitPrice: med.price,
          unitCost: med.costPrice,
          availableQty: med.quantity,
        },
      ]);
    }
    setSearchQuery("");
  }

  function updateCartQty(medicineId: number, qty: number) {
    if (qty < 1) {
      setCart(cart.filter((c) => c.medicineId !== medicineId));
      return;
    }
    const item = cart.find((c) => c.medicineId === medicineId);
    if (item && qty > item.availableQty) {
      toast.error("Insufficient stock");
      return;
    }
    setCart(
      cart.map((c) =>
        c.medicineId === medicineId ? { ...c, quantity: qty } : c,
      ),
    );
  }

  const totals = useMemo(() => {
    const revenue = cart.reduce((sum, c) => sum + c.unitPrice * c.quantity, 0);
    const cost = cart.reduce((sum, c) => sum + c.unitCost * c.quantity, 0);
    const profit = revenue - cost;
    return { revenue, cost, profit };
  }, [cart]);

  function handleRecordSale() {
    if (cart.length === 0) {
      toast.error("Add at least one item to the cart");
      return;
    }
    const customer = customers.find((c) => c.id === Number(selectedCustomerId));
    const sale = addSale({
      customerId: customer?.id,
      customerName: customer?.name || "Walk-in Customer",
      date: saleDate,
      items: cart.map(({ availableQty: _, ...item }) => item),
      totalRevenue: totals.revenue,
      totalCost: totals.cost,
      totalProfit: totals.profit,
    });
    setReceiptSale(sale);
    setCart([]);
    setSelectedCustomerId("walkin");
    setSaleDate(new Date().toISOString().split("T")[0]);
    refreshSales();
    toast.success("Sale recorded successfully!");
  }

  // History filter
  const filteredSales = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
      .toISOString()
      .split("T")[0];
    const monthStart = startOfMonth(new Date()).toISOString().split("T")[0];

    return sales
      .filter((s) => {
        if (historyFilter === "today") return s.date === today;
        if (historyFilter === "week") return s.date >= weekStart;
        if (historyFilter === "month") return s.date >= monthStart;
        return true;
      })
      .filter(
        (s) =>
          historySearch === "" ||
          s.customerName.toLowerCase().includes(historySearch.toLowerCase()),
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }, [sales, historyFilter, historySearch]);

  const historyTotals = useMemo(
    () => ({
      revenue: filteredSales.reduce((s, sale) => s + sale.totalRevenue, 0),
      cost: filteredSales.reduce((s, sale) => s + sale.totalCost, 0),
      profit: filteredSales.reduce((s, sale) => s + sale.totalProfit, 0),
    }),
    [filteredSales],
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Tabs */}
      <div className="flex gap-1 rounded-xl bg-muted p-1 w-fit">
        <button
          type="button"
          onClick={() => setTab("new")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${tab === "new" ? "bg-background shadow-xs text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          New Sale
        </button>
        <button
          type="button"
          onClick={() => setTab("history")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${tab === "history" ? "bg-background shadow-xs text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          Sales History
        </button>
      </div>

      {tab === "new" ? (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left: Medicine search */}
          <div className="space-y-4 lg:col-span-3">
            <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <h3 className="mb-3 font-semibold text-foreground">
                Search & Add Medicines
              </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search medicine by name or category..."
                  className="pl-9"
                />
              </div>

              {filteredMedicines.length > 0 && (
                <div className="mt-2 rounded-lg border border-border bg-background shadow-xs">
                  {filteredMedicines.map((med) => (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => addToCart(med)}
                      className="flex w-full items-center justify-between px-3 py-2.5 text-sm hover:bg-muted/50 transition-colors first:rounded-t-lg last:rounded-b-lg border-b last:border-0 border-border"
                    >
                      <div className="text-left">
                        <p className="font-medium text-foreground">
                          {med.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {med.category} • {med.quantity} in stock
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-primary">
                          ${med.price.toFixed(2)}
                        </p>
                        <Plus className="ml-auto h-4 w-4 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {searchQuery && filteredMedicines.length === 0 && (
                <p className="mt-2 text-sm text-muted-foreground">
                  No medicines found for "{searchQuery}"
                </p>
              )}
            </div>

            {/* Cart */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <h3 className="mb-3 font-semibold text-foreground flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-primary" />
                Cart ({cart.length} items)
              </h3>
              {cart.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  <ShoppingCart className="mx-auto mb-2 h-8 w-8 opacity-30" />
                  Search and add medicines above
                </div>
              ) : (
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div
                      key={item.medicineId}
                      className="flex items-center gap-3 rounded-lg border border-border p-3"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {item.medicineName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ${item.unitPrice.toFixed(2)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            updateCartQty(item.medicineId, item.quantity - 1)
                          }
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Input
                          type="number"
                          min="1"
                          max={item.availableQty}
                          value={item.quantity}
                          onChange={(e) =>
                            updateCartQty(
                              item.medicineId,
                              Number.parseInt(e.target.value) || 1,
                            )
                          }
                          className="h-7 w-14 text-center text-sm"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            updateCartQty(item.medicineId, item.quantity + 1)
                          }
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="w-20 text-right font-semibold text-foreground">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() =>
                          setCart(
                            cart.filter(
                              (c) => c.medicineId !== item.medicineId,
                            ),
                          )
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Order summary */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <h3 className="mb-4 font-semibold text-foreground">
                Order Details
              </h3>
              <div className="space-y-3">
                <div>
                  <Label>Customer</Label>
                  <Select
                    value={selectedCustomerId}
                    onValueChange={setSelectedCustomerId}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="walkin">Walk-in Customer</SelectItem>
                      {customers.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={saleDate}
                    onChange={(e) => setSaleDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <h3 className="mb-3 font-semibold text-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Order Summary
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Subtotal (Revenue)
                  </span>
                  <span className="font-semibold">
                    ${totals.revenue.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cost</span>
                  <span className="text-muted-foreground">
                    ${totals.cost.toFixed(2)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span className="text-primary">
                    ${totals.revenue.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between rounded-lg bg-green-50 px-3 py-2">
                  <span className="font-medium text-green-700">Profit</span>
                  <span className="font-bold text-green-700">
                    ${totals.profit.toFixed(2)}
                  </span>
                </div>
              </div>
              <Button
                className="mt-4 w-full bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleRecordSale}
                disabled={cart.length === 0}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Record Sale
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-1 rounded-xl bg-muted p-1 w-fit">
              {(["today", "week", "month", "all"] as DateFilter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setHistoryFilter(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-all ${historyFilter === f ? "bg-background shadow-xs text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {f === "week"
                    ? "This Week"
                    : f === "month"
                      ? "This Month"
                      : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by customer..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                label: "Total Revenue",
                value: historyTotals.revenue,
                color: "text-foreground",
              },
              {
                label: "Total Cost",
                value: historyTotals.cost,
                color: "text-muted-foreground",
              },
              {
                label: "Net Profit",
                value: historyTotals.profit,
                color: "text-green-600",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-card p-4 shadow-xs"
              >
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>
                  ${stat.value.toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-xl border border-border shadow-xs">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left">
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Revenue
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">Cost</th>
                  <th className="px-4 py-3 text-right font-semibold">Profit</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredSales.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-12 text-center text-muted-foreground"
                    >
                      <Calendar className="mx-auto mb-2 h-8 w-8 opacity-30" />
                      No sales found for this period
                    </td>
                  </tr>
                ) : (
                  filteredSales.map((sale) => (
                    <tr
                      key={sale.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-3 text-muted-foreground">
                        {format(parseISO(sale.date), "MMM d, yyyy")}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {sale.customerName}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {sale.items.length}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        ${sale.totalRevenue.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        ${sale.totalCost.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-green-600">
                        ${sale.totalProfit.toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1 text-xs"
                          onClick={() => setReceiptSale(sale)}
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Receipt
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {filteredSales.length > 0 && (
                <tfoot>
                  <tr className="border-t-2 border-border bg-muted/40 font-bold">
                    <td className="px-4 py-3" colSpan={3}>
                      Totals ({filteredSales.length} sales)
                    </td>
                    <td className="px-4 py-3 text-right">
                      ${historyTotals.revenue.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      ${historyTotals.cost.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-green-600">
                      ${historyTotals.profit.toFixed(2)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptSale && (
        <Dialog open={!!receiptSale} onOpenChange={() => setReceiptSale(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Printer className="h-4 w-4 text-primary" />
                  Receipt
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setReceiptSale(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </DialogTitle>
            </DialogHeader>
            <ReceiptContent sale={receiptSale} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function ReceiptContent({ sale }: { sale: Sale }) {
  function handlePrint() {
    window.print();
  }

  return (
    <div>
      <div className="print-receipt rounded-lg border border-border p-4 text-sm font-mono">
        <div className="mb-4 text-center">
          <p className="text-lg font-bold">PharmaCare</p>
          <p className="text-xs text-muted-foreground">Pharmacy Receipt</p>
          <p className="text-xs text-muted-foreground">
            {format(parseISO(sale.date), "MMMM d, yyyy")}
          </p>
          <p className="text-xs text-muted-foreground">
            Receipt #: {sale.id.toString().padStart(5, "0")}
          </p>
        </div>
        <Separator className="my-3" />
        <p className="mb-2 text-xs">Customer: {sale.customerName}</p>
        <div className="space-y-1">
          {sale.items.map((item) => (
            <div
              key={`${item.medicineId}-${item.quantity}`}
              className="flex justify-between text-xs"
            >
              <span className="truncate mr-2">{item.medicineName}</span>
              <span className="whitespace-nowrap">
                {item.quantity} × ${item.unitPrice.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
        <Separator className="my-3" />
        <div className="space-y-1 text-xs">
          <div className="flex justify-between font-bold text-sm">
            <span>TOTAL</span>
            <span>${sale.totalRevenue.toFixed(2)}</span>
          </div>
        </div>
        <Separator className="my-3" />
        <p className="text-center text-xs text-muted-foreground">
          Thank you for your purchase!
        </p>
      </div>
      <Button
        className="mt-4 w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 no-print"
        onClick={handlePrint}
      >
        <Printer className="h-4 w-4" />
        Print Receipt
      </Button>
    </div>
  );
}
